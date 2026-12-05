<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contract;
use App\Models\Project;
use App\Models\Message;
use App\Models\Conversation;
use App\Models\EscrowPayment;
use App\Models\PaymentTransaction;
use App\Models\Wallet;
use App\Models\Notification;
use Illuminate\Support\Facades\DB;

class ContractController extends Controller
{
    /**
     * Client creates a contract.
     */
    public function store(Request $request)
    {
        $request->validate([
            'project_id' => 'required|exists:projects,id',
            'freelancer_id' => 'required|exists:users,id',
            'agreed_price' => 'required|numeric|min:1',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $project = Project::findOrFail($request->project_id);
        
        // Ensure auth user is the project owner
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Only project owners can create contracts.'], 403);
        }

        return DB::transaction(function () use ($request, $project) {
            $contract = Contract::create([
                'project_id' => $project->id,
                'client_id' => auth()->id(),
                'freelancer_id' => $request->freelancer_id,
                'agreed_price' => $request->agreed_price,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'status' => 'pending',
            ]);

            // Find conversation to inject contract message
            $conversation = Conversation::where('project_id', $project->id)
                ->where('client_id', auth()->id())
                ->where('freelancer_id', $request->freelancer_id)
                ->first();

            if ($conversation) {
                Message::create([
                    'conversation_id' => $conversation->id,
                    'sender_id' => auth()->id(),
                    'message' => 'I have created a contract for this project. Please review and accept it.',
                    'type' => 'contract',
                    'metadata' => [
                        'contract_id' => $contract->id,
                        'project_title' => $project->title,
                        'price' => $contract->agreed_price,
                        'status' => 'pending',
                        'payment_status' => 'unpaid',
                        'start_date' => $contract->start_date,
                        'end_date' => $contract->end_date,
                    ]
                ]);
            }

            return response()->json([
                'message' => 'Contract created and sent to freelancer.',
                'contract' => $contract
            ], 201);
        });
    }

    /**
     * Freelancer accepts the contract.
     */
    public function accept($id)
    {
        $contract = Contract::findOrFail($id);

        if ($contract->freelancer_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized. Contract is for user ' . $contract->freelancer_id . ' but you are ' . auth()->id()], 403);
        }

        if ($contract->status !== 'pending') {
            return response()->json(['message' => 'Contract is already ' . $contract->status], 400);
        }

        return DB::transaction(function () use ($contract) {
            $contract->update(['status' => 'active']);
            
            // Update project status
            $contract->project->update(['status' => 'in_progress']);

            // Reject all other applications for this project and mark this freelancer accepted
            \App\Services\ProjectApplicationService::rejectCompetingApplications($contract->project, $contract->freelancer_id);

            // Sync message metadata
            $this->updateMessageMetadata($contract->id, 'active');

            // Create notification for client
            \App\Models\Notification::create([
                'user_id' => $contract->client_id,
                'sender_id' => auth()->id(),
                'type' => 'contract_accepted',
                'notifiable_type' => Contract::class,
                'notifiable_id' => $contract->id,
                'data' => [
                    'message' => 'Your contract for "' . $contract->project->title . '" has been accepted!',
                    'contract_id' => $contract->id,
                    'project_id' => $contract->project_id,
                ],
            ]);

            return response()->json([
                'message' => 'Contract accepted. Project is now in progress.',
                'contract' => $contract
            ]);
        });
    }

    /**
     * Freelancer rejects the contract.
     */
    public function reject($id)
    {
        $contract = Contract::findOrFail($id);

        if ($contract->freelancer_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        if ($contract->status !== 'pending') {
            return response()->json(['message' => 'Contract is already ' . $contract->status], 400);
        }

        return DB::transaction(function () use ($contract) {
            $contract->update(['status' => 'cancelled']);
            
            // Sync message metadata
            $this->updateMessageMetadata($contract->id, 'cancelled');

            return response()->json([
                'message' => 'Contract rejected.',
                'contract' => $contract
            ]);
        });
    }

    /**
     * Helper to sync message metadata with contract status
     */
    private function updateMessageMetadata($contractId, $status)
    {
        $message = Message::where('type', 'contract')
            ->where('metadata->contract_id', $contractId)
            ->first();

        if ($message) {
            $metadata = $message->metadata;
            $metadata['status'] = $status;
            $message->update(['metadata' => $metadata]);
        }
    }

    /**
     * Freelancer submits deliverables for the contract.
     */
    public function submit($id)
    {
        $contract = Contract::findOrFail($id);

        if ($contract->freelancer_id !== auth()->id()) {
            return response()->json(['message' => 'Only the freelancer can submit deliverables.'], 403);
        }

        if ($contract->status !== 'funded') {
            return response()->json(['message' => 'Contract must be funded before submitting. Current status: ' . $contract->status], 400);
        }

        return DB::transaction(function () use ($contract) {
            $contract->update(['status' => 'submitted']);

            // Update message metadata in chat
            $this->updateMessageMetadata($contract->id, 'submitted');

            // Notify client that deliverables are ready for review
            Notification::create([
                'user_id' => $contract->client_id,
                'sender_id' => auth()->id(),
                'type' => 'deliverables_submitted',
                'notifiable_type' => Contract::class,
                'notifiable_id' => $contract->id,
                'data' => [
                    'message' => 'Freelancer has submitted deliverables for "' . $contract->project->title . '". Please review and accept.',
                    'contract_id' => $contract->id,
                    'project_id' => $contract->project_id,
                ],
            ]);

            return response()->json([
                'message' => 'Deliverables submitted. Waiting for client approval.',
                'contract' => $contract,
            ]);
        });
    }

    /**
     * Client accepts deliverables and releases escrow to freelancer.
     * This is the final step that transfers funds to the freelancer's wallet.
     */
    public function complete($id)
    {
        $contract = Contract::with(['escrowPayment', 'project'])->findOrFail($id);

        if ($contract->client_id !== auth()->id()) {
            return response()->json(['message' => 'Only the client can accept deliverables.'], 403);
        }

        if ($contract->status !== 'submitted') {
            return response()->json(['message' => 'Contract must have submitted deliverables. Current status: ' . $contract->status], 400);
        }

        $escrow = $contract->escrowPayment;

        if (!$escrow || !$escrow->isHeld()) {
            return response()->json(['message' => 'No held escrow found for this contract.'], 400);
        }

        return DB::transaction(function () use ($contract, $escrow) {
            // 1. Release escrow
            $escrow->release();

            // 2. Update contract status
            $contract->update([
                'status' => 'completed',
                'payment_status' => 'released',
            ]);

            // 3. Update project status
            $contract->project->update(['status' => 'completed']);

            // 4. Credit freelancer's wallet
            $wallet = Wallet::firstOrCreate(
                ['user_id' => $contract->freelancer_id],
                ['total_balance' => 0, 'available_balance' => 0, 'pending_balance' => 0, 'withdrawable_balance' => 0]
            );

            $wallet->increment('total_balance', $escrow->net_amount);
            $wallet->increment('available_balance', $escrow->net_amount);
            $wallet->increment('withdrawable_balance', $escrow->net_amount);

            $wallet->refresh();

            // 5. Create payment transaction (freelancer credit)
            PaymentTransaction::create([
                'user_id' => $contract->freelancer_id,
                'contract_id' => $contract->id,
                'escrow_payment_id' => $escrow->id,
                'type' => 'escrow_release',
                'amount' => $escrow->net_amount,
                'direction' => 'credit',
                'balance_after' => $wallet->available_balance,
                'description' => 'Payment released for contract #' . $contract->id . ' — "' . $contract->project->title . '"',
            ]);

            // 6. If platform fee exists, log it
            if ($escrow->platform_fee > 0) {
                PaymentTransaction::create([
                    'user_id' => $contract->client_id,
                    'contract_id' => $contract->id,
                    'escrow_payment_id' => $escrow->id,
                    'type' => 'platform_fee',
                    'amount' => $escrow->platform_fee,
                    'direction' => 'debit',
                    'description' => 'Platform fee for contract #' . $contract->id,
                ]);
            }

            // 7. Update message metadata in chat
            $this->updateMessageMetadata($contract->id, 'completed');

            // 8. Notify freelancer
            Notification::create([
                'user_id' => $contract->freelancer_id,
                'sender_id' => auth()->id(),
                'type' => 'payment_released',
                'notifiable_type' => Contract::class,
                'notifiable_id' => $contract->id,
                'data' => [
                    'message' => 'Payment of $' . number_format($escrow->net_amount, 2) . ' has been released to your wallet for "' . $contract->project->title . '"!',
                    'contract_id' => $contract->id,
                    'project_id' => $contract->project_id,
                    'amount' => $escrow->net_amount,
                ],
            ]);

            return response()->json([
                'message' => 'Project accepted! Payment of $' . number_format($escrow->net_amount, 2) . ' released to freelancer.',
                'contract' => $contract->fresh(),
                'wallet_balance' => $wallet->available_balance,
            ]);
        });
    }
}

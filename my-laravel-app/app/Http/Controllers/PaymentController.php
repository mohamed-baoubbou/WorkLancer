<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contract;
use App\Models\EscrowPayment;
use App\Models\PaymentTransaction;
use App\Models\Wallet;
use Illuminate\Support\Facades\DB;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;

class PaymentController extends Controller
{
    public function __construct()
    {
        Stripe::setApiKey(config('stripe.secret'));
    }

    /**
     * Create a Stripe Checkout Session for a contract.
     * Only the client (contract owner) can initiate payment.
     */
    public function createCheckout(Request $request)
    {
        $request->validate([
            'contract_id' => 'required|exists:contracts,id',
        ]);

        $contract = Contract::with('project')->findOrFail($request->contract_id);

        // Authorization: only the client can pay
        if ($contract->client_id !== auth()->id()) {
            return response()->json(['message' => 'Only the contract client can make payments.'], 403);
        }

        // Contract must be active (freelancer accepted)
        if ($contract->status !== 'active') {
            return response()->json(['message' => 'Contract must be active before payment. Current status: ' . $contract->status], 400);
        }

        // Prevent duplicate payments
        if ($contract->payment_status !== 'unpaid') {
            return response()->json(['message' => 'This contract has already been paid.'], 400);
        }

        // Calculate platform fee
        $feePercentage = config('stripe.platform_fee_percentage', 0);
        $amount = $contract->agreed_price;
        $platformFee = round($amount * ($feePercentage / 100), 2);
        $netAmount = $amount - $platformFee;

        try {
            // Create Stripe Checkout Session
            $session = StripeSession::create([
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price_data' => [
                        'currency' => config('stripe.currency', 'usd'),
                        'product_data' => [
                            'name' => 'Contract Payment: ' . $contract->project->title,
                            'description' => 'Payment for contract #' . $contract->id . ' — Freelancer work on "' . $contract->project->title . '"',
                        ],
                        'unit_amount' => (int) ($amount * 100), // Stripe uses cents
                    ],
                    'quantity' => 1,
                ]],
                'mode' => 'payment',
                'success_url' => config('app.url') . '/payment/success?session_id={CHECKOUT_SESSION_ID}&contract_id=' . $contract->id,
                'cancel_url' => config('app.url') . '/payment/cancel?contract_id=' . $contract->id,
                'metadata' => [
                    'contract_id' => $contract->id,
                    'client_id' => $contract->client_id,
                    'freelancer_id' => $contract->freelancer_id,
                    'project_id' => $contract->project_id,
                ],
                'customer_email' => auth()->user()->email,
            ]);

            // Create pending escrow record
            DB::transaction(function () use ($contract, $session, $amount, $platformFee, $netAmount) {
                EscrowPayment::create([
                    'contract_id' => $contract->id,
                    'client_id' => $contract->client_id,
                    'freelancer_id' => $contract->freelancer_id,
                    'amount' => $amount,
                    'platform_fee' => $platformFee,
                    'net_amount' => $netAmount,
                    'stripe_checkout_session_id' => $session->id,
                    'status' => 'pending',
                ]);

                $contract->update([
                    'stripe_checkout_session_id' => $session->id,
                ]);
            });

            return response()->json([
                'checkout_url' => $session->url,
                'session_id' => $session->id,
            ]);

        } catch (\Stripe\Exception\ApiErrorException $e) {
            return response()->json([
                'message' => 'Failed to create payment session.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Handle successful payment return from Stripe.
     * Note: Actual payment confirmation happens via webhook.
     * This just returns status info for the frontend.
     */
    public function success(Request $request)
    {
        $sessionId = $request->query('session_id');
        $contractId = $request->query('contract_id');

        if (!$sessionId || !$contractId) {
            return response()->json(['message' => 'Missing parameters.'], 400);
        }

        $contract = Contract::with('escrowPayment')->findOrFail($contractId);

        return response()->json([
            'message' => 'Payment is being processed.',
            'contract' => $contract,
            'payment_status' => $contract->payment_status,
            'escrow_status' => $contract->escrowPayment?->status ?? 'unknown',
        ]);
    }

    /**
     * Handle cancelled payment return from Stripe.
     */
    public function cancel(Request $request)
    {
        $contractId = $request->query('contract_id');

        if ($contractId) {
            // Clean up pending escrow if payment was cancelled
            $escrow = EscrowPayment::where('contract_id', $contractId)
                ->where('status', 'pending')
                ->first();

            if ($escrow) {
                $escrow->delete();
            }

            // Reset checkout session ID on contract
            Contract::where('id', $contractId)->update([
                'stripe_checkout_session_id' => null,
            ]);
        }

        return response()->json([
            'message' => 'Payment was cancelled. You can try again.',
            'contract_id' => $contractId,
        ]);
    }

    /**
     * Get payment status for a contract.
     */
    public function getContractPayment($id)
    {
        $contract = Contract::with(['escrowPayment', 'paymentTransactions'])
            ->findOrFail($id);

        // Authorization: only client or freelancer of this contract
        if ($contract->client_id !== auth()->id() && $contract->freelancer_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return response()->json([
            'contract_id' => $contract->id,
            'agreed_price' => $contract->agreed_price,
            'status' => $contract->status,
            'payment_status' => $contract->payment_status,
            'escrow' => $contract->escrowPayment,
            'transactions' => $contract->paymentTransactions,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contract;
use App\Models\EscrowPayment;
use App\Models\PaymentTransaction;
use App\Models\Wallet;
use App\Models\Notification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Stripe\Stripe;
use Stripe\Webhook;

class StripeWebhookController extends Controller
{
    /**
     * Handle incoming Stripe webhook events.
     * This endpoint is called by Stripe, NOT by our frontend.
     */
    public function handle(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $webhookSecret = config('stripe.webhook_secret');

        // Verify webhook signature
        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $webhookSecret);
        } catch (\UnexpectedValueException $e) {
            Log::error('Stripe Webhook: Invalid payload', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            Log::error('Stripe Webhook: Signature verification failed', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        Log::info('Stripe Webhook received', ['type' => $event->type, 'id' => $event->id]);

        switch ($event->type) {
            case 'checkout.session.completed':
                return $this->handleCheckoutCompleted($event->data->object);

            case 'payment_intent.payment_failed':
                return $this->handlePaymentFailed($event->data->object);

            default:
                Log::info('Stripe Webhook: Unhandled event type', ['type' => $event->type]);
                return response()->json(['message' => 'Event type not handled'], 200);
        }
    }

    /**
     * Handle successful checkout completion.
     * This confirms the payment and moves funds into escrow.
     */
    private function handleCheckoutCompleted($session)
    {
        $sessionId = $session->id;
        $paymentIntentId = $session->payment_intent;
        $contractId = $session->metadata->contract_id ?? null;

        if (!$contractId) {
            Log::error('Stripe Webhook: Missing contract_id in session metadata', ['session_id' => $sessionId]);
            return response()->json(['error' => 'Missing contract_id'], 400);
        }

        // Idempotency check: prevent duplicate processing
        $existingEscrow = EscrowPayment::where('stripe_payment_intent_id', $paymentIntentId)
            ->where('status', 'held')
            ->first();

        if ($existingEscrow) {
            Log::info('Stripe Webhook: Payment already processed', ['payment_intent' => $paymentIntentId]);
            return response()->json(['message' => 'Already processed'], 200);
        }

        try {
            DB::transaction(function () use ($sessionId, $paymentIntentId, $contractId) {
                // Find the pending escrow record
                $escrow = EscrowPayment::where('stripe_checkout_session_id', $sessionId)
                    ->where('status', 'pending')
                    ->lockForUpdate()
                    ->firstOrFail();

                // Mark escrow as held
                $escrow->markAsHeld($paymentIntentId);

                // Update contract status
                $contract = Contract::findOrFail($contractId);
                $contract->update([
                    'status' => 'funded',
                    'payment_status' => 'paid',
                ]);

                // Create payment transaction record (client debit)
                PaymentTransaction::create([
                    'user_id' => $escrow->client_id,
                    'contract_id' => $contractId,
                    'escrow_payment_id' => $escrow->id,
                    'type' => 'escrow_deposit',
                    'amount' => $escrow->amount,
                    'direction' => 'debit',
                    'stripe_transaction_id' => $paymentIntentId,
                    'description' => 'Payment for contract #' . $contractId . ' held in escrow.',
                ]);

                // Update message metadata in chat
                $this->updateContractMessageMetadata($contractId, 'funded', 'paid');

                // Notify freelancer that payment is secured
                Notification::create([
                    'user_id' => $escrow->freelancer_id,
                    'sender_id' => $escrow->client_id,
                    'type' => 'payment_secured',
                    'notifiable_type' => Contract::class,
                    'notifiable_id' => $contractId,
                    'data' => [
                        'message' => 'Payment of $' . number_format($escrow->amount, 2) . ' has been secured in escrow for contract #' . $contractId,
                        'contract_id' => $contractId,
                        'amount' => $escrow->amount,
                    ],
                ]);

                Log::info('Stripe Webhook: Payment processed successfully', [
                    'contract_id' => $contractId,
                    'amount' => $escrow->amount,
                    'payment_intent' => $paymentIntentId,
                ]);
            });

            return response()->json(['message' => 'Payment processed'], 200);

        } catch (\Exception $e) {
            Log::error('Stripe Webhook: Failed to process payment', [
                'error' => $e->getMessage(),
                'session_id' => $sessionId,
                'contract_id' => $contractId,
            ]);
            return response()->json(['error' => 'Processing failed'], 500);
        }
    }

    /**
     * Handle failed payment attempt.
     */
    private function handlePaymentFailed($paymentIntent)
    {
        $contractId = $paymentIntent->metadata->contract_id ?? null;

        Log::warning('Stripe Webhook: Payment failed', [
            'payment_intent' => $paymentIntent->id,
            'contract_id' => $contractId,
        ]);

        if ($contractId) {
            // Notify client about failure
            $contract = Contract::find($contractId);
            if ($contract) {
                Notification::create([
                    'user_id' => $contract->client_id,
                    'sender_id' => $contract->client_id,
                    'type' => 'payment_failed',
                    'notifiable_type' => Contract::class,
                    'notifiable_id' => $contractId,
                    'data' => [
                        'message' => 'Payment for contract #' . $contractId . ' failed. Please try again.',
                        'contract_id' => $contractId,
                    ],
                ]);
            }
        }

        return response()->json(['message' => 'Failure logged'], 200);
    }

    /**
     * Update contract message metadata in chat to reflect payment status.
     */
    private function updateContractMessageMetadata($contractId, $contractStatus, $paymentStatus)
    {
        $message = \App\Models\Message::where('type', 'contract')
            ->where('metadata->contract_id', $contractId)
            ->first();

        if ($message) {
            $metadata = $message->metadata;
            $metadata['status'] = $contractStatus;
            $metadata['payment_status'] = $paymentStatus;
            $message->update(['metadata' => $metadata]);
        }
    }
}

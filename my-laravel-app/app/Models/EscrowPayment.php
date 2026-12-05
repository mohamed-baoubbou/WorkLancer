<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EscrowPayment extends Model
{
    protected $fillable = [
        'contract_id',
        'client_id',
        'freelancer_id',
        'amount',
        'platform_fee',
        'net_amount',
        'stripe_payment_intent_id',
        'stripe_checkout_session_id',
        'status',
        'held_at',
        'released_at',
        'refunded_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'platform_fee' => 'decimal:2',
        'net_amount' => 'decimal:2',
        'held_at' => 'datetime',
        'released_at' => 'datetime',
        'refunded_at' => 'datetime',
    ];

    // ─── Relationships ─────────────────────────────

    public function contract()
    {
        return $this->belongsTo(Contract::class);
    }

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function freelancer()
    {
        return $this->belongsTo(User::class, 'freelancer_id');
    }

    public function transactions()
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    // ─── Helpers ────────────────────────────────────

    public function isHeld(): bool
    {
        return $this->status === 'held';
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isReleased(): bool
    {
        return $this->status === 'released';
    }

    /**
     * Mark escrow as held (funds captured from client).
     */
    public function markAsHeld(string $paymentIntentId = null): void
    {
        $this->update([
            'status' => 'held',
            'stripe_payment_intent_id' => $paymentIntentId ?? $this->stripe_payment_intent_id,
            'held_at' => now(),
        ]);
    }

    /**
     * Release escrow funds to freelancer's wallet.
     */
    public function release(): void
    {
        $this->update([
            'status' => 'released',
            'released_at' => now(),
        ]);
    }

    /**
     * Refund escrow back to client.
     */
    public function refund(): void
    {
        $this->update([
            'status' => 'refunded',
            'refunded_at' => now(),
        ]);
    }
}

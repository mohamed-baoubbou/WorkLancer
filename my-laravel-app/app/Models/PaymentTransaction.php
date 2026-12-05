<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentTransaction extends Model
{
    protected $fillable = [
        'user_id',
        'contract_id',
        'escrow_payment_id',
        'type',
        'amount',
        'direction',
        'balance_after',
        'stripe_transaction_id',
        'description',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'balance_after' => 'decimal:2',
    ];

    // ─── Relationships ─────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function contract()
    {
        return $this->belongsTo(Contract::class);
    }

    public function escrowPayment()
    {
        return $this->belongsTo(EscrowPayment::class);
    }

    // ─── Helpers ────────────────────────────────────

    public function isCredit(): bool
    {
        return $this->direction === 'credit';
    }

    public function isDebit(): bool
    {
        return $this->direction === 'debit';
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Contract extends Model
{
    protected $fillable = [
        'project_id',
        'client_id',
        'freelancer_id',
        'agreed_price',
        'status',
        'payment_status',
        'stripe_checkout_session_id',
        'start_date',
        'end_date',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function freelancer()
    {
        return $this->belongsTo(User::class, 'freelancer_id');
    }

    public function escrowPayment()
    {
        return $this->hasOne(EscrowPayment::class);
    }

    public function paymentTransactions()
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function deliveries()
    {
        return $this->hasMany(Delivery::class)->orderBy('created_at', 'desc');
    }

    public function latestDelivery()
    {
        return $this->hasOne(Delivery::class)->latestOfMany();
    }
}

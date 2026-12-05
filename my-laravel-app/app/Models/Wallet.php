<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Wallet extends Model
{
    protected $fillable = [
        'user_id',
        'total_balance',
        'available_balance',
        'pending_balance',
        'withdrawable_balance',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PortfolioAttachment extends Model
{
    protected $fillable = ['portfolio_id', 'user_id', 'file_path', 'file_type'];

    public function portfolio()
    {
        return $this->belongsTo(Portfolio::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

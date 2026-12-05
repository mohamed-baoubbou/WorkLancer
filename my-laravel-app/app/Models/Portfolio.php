<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Portfolio extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'project_date',
        'skills',
        'image_path',
        'is_verified',
        'likes_count',
        'views_count',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function attachments()
    {
        return $this->hasMany(PortfolioAttachment::class);
    }

    public function likes()
    {
        return $this->hasMany(PortfolioLike::class);
    }

    public function isLikedByUser($userId)
    {
        if (!$userId) return false;
        return $this->likes()->where('user_id', $userId)->exists();
    }
}
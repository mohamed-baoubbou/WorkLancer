<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class project_user extends Model
{
    protected $table = 'project_user';

    protected $fillable = [
        'user_id',
        'project_id',
        'status',
        'price_offer',
        'duration_days',
        'cover_letter',
    ];

    /**
     * The project this offer/proposal belongs to.
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * The user (freelancer) who made this offer/proposal.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Notifications linked to this offer/proposal (polymorphic).
     */
    public function notifications()
    {
        return $this->morphMany(Notification::class, 'notifiable');
    }
}

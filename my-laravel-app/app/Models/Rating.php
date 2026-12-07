<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rating extends Model
{
    protected $fillable = [
        'project_id',
        'rater_id',
        'ratee_id',
        'rating_type',
        'overall_rating',
        'professionalism',
        'communication',
        'quality',
        'expertise',
        'deadline',
        'repeat_hire',
        'review_text',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function rater()
    {
        return $this->belongsTo(User::class, 'rater_id');
    }

    public function ratee()
    {
        return $this->belongsTo(User::class, 'ratee_id');
    }

    protected static function boot()
    {
        parent::boot();

        static::saving(function ($rating) {
            $sum = $rating->professionalism + 
                   $rating->communication + 
                   $rating->quality + 
                   $rating->expertise + 
                   $rating->deadline + 
                   $rating->repeat_hire;
                   
            $rating->overall_rating = round($sum / 6, 2);
        });
    }
}

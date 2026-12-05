<?php
 
 namespace App\Models;
 
 use Illuminate\Database\Eloquent\Model;
 
 class Project extends Model
 {
     protected $fillable = [
         'user_id',
         'title',
         'slug',
         'description',
         'status',
         'budget_min',
         'budget_max',
         'duration_days',
         'deadline',
     ];
 
     public function user()
     {
         return $this->belongsTo(User::class);
     }
 
     public function skills()
     {
         return $this->belongsToMany(Skill::class, 'project_skill');
     }
      public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // freelancers who applied
    public function applicants()
    {
        return $this->belongsToMany(User::class, 'project_user')
            ->withPivot([
                'status',
                'price_offer',
                'duration_days',
                'cover_letter'
            ])
            ->withTimestamps();
    }

    public function ratings()
    {
        return $this->hasMany(Rating::class);
    }

    public function projectWorking()
    {
        return $this->hasOne(ProjectWorking::class);
    }

    /**
     * Notifications linked to this project (polymorphic).
     */
    public function notifications()
    {
        return $this->morphMany(Notification::class, 'notifiable');
    }
}


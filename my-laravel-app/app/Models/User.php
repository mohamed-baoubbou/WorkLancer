<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name_user',
        'name',
        'last_name',
        'email',
        'password',
        'typeUser',
        'verified',
        'country',
        'gender',
        'birthday',
        'phone_number',
        'hide_profile_picture',
        'hide_profile',
        'jobTitle',
        'specialization',
        'bio',
        'skills',
        'tell_us_about',
        'admission_score',
        'admission_total',
        'admission_passed',
        'registration_completed_at',
    ];

    protected $attributes = [
        'verified' => 'PENDING',
    ];

    /**
     * Determine whether the user account is verified by an administrator.
     */
    public function isVerified(): bool
    {
        if (strtolower((string) $this->typeUser) === 'admin') {
            return true;
        }

        return in_array(strtoupper((string) $this->verified), ['YES', 'VERIFIED', '1', 'TRUE'], true);
    }

    /**
     * The accessors to append to the model's array form.
     *
     * @var array
     */
    protected $appends = ['average_rating', 'received_ratings_count'];

    public function getReceivedRatingsCountAttribute()
    {
        return $this->receivedRatings()->count();
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function portfolios()
    {
        return $this->hasMany(\App\Models\Portfolio::class);
    }

    public function projects()
    {
        return $this->hasMany(\App\Models\Project::class);
    }
    public function appliedProjects()
    {
        return $this->belongsToMany(Project::class, 'project_user')
            ->withPivot([
                'status',
                'price_offer',
                'duration_days',
                'cover_letter'
            ])
            ->withTimestamps();
    }

    public function givenRatings()
    {
        return $this->hasMany(Rating::class, 'rater_id');
    }

    public function receivedRatings()
    {
        return $this->hasMany(Rating::class, 'ratee_id');
    }

    public function getAverageRatingAttribute()
    {
        return $this->receivedRatings()->avg('overall_rating') ?? 0;
    }

    public function wallet()
    {
        return $this->hasOne(Wallet::class);
    }

    public function escrowPaymentsAsClient()
    {
        return $this->hasMany(EscrowPayment::class, 'client_id');
    }

    public function escrowPaymentsAsFreelancer()
    {
        return $this->hasMany(EscrowPayment::class, 'freelancer_id');
    }

    public function paymentTransactions()
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function clientContracts()
    {
        return $this->hasMany(Contract::class, 'client_id');
    }

    public function freelancerContracts()
    {
        return $this->hasMany(Contract::class, 'freelancer_id');
    }

    /**
     * All notifications received by this user.
     */
    public function notifications()
{
    return $this->hasMany(Notification::class, 'user_id');
}

public function sentNotifications()
{
    return $this->hasMany(Notification::class, 'sender_id');
}

public function unreadNotifications()
{
    return $this->notifications()->whereNull('read_at');
}

}
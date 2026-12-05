<?php
namespace App\Jobs;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use App\Mail\UserNotVerifiedMail;

class SendUserNotVerifiedEmail
{
    use Dispatchable, Queueable, SerializesModels;

    public function __construct(public int $userId) {}

    public function handle()
    {
        $user = User::find($this->userId);

        if (!$user) {
            return ;
        }

        if ($user->verified !== 'NO') {
            return ;
        }

        Mail::to($user->email)->send(
            new UserNotVerifiedMail($user)
        );
    }
}
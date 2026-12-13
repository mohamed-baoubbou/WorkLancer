<?php

namespace App\Http\Controllers;

use App\Mail\UserNotVerifiedMail;
use App\Mail\UserVerifiedMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class AdminUserVerificationController extends Controller
{
    public function index(Request $request)
    {
        $status = strtolower((string) $request->query('status', 'pending'));
        $search = trim((string) $request->query('search', ''));

        $baseQuery = User::where(function ($q) {
            $q->whereNull('typeUser')
              ->orWhereRaw('LOWER(typeUser) != ?', ['admin']);
        });

        $counts = [
            'pending' => (clone $baseQuery)->where(function ($q) {
                $q->whereNull('verified')->orWhere('verified', 'PENDING');
            })->count(),
            'verified' => (clone $baseQuery)->whereIn('verified', ['YES', 'verified', '1', 'true'])->count(),
            'rejected' => (clone $baseQuery)->where('verified', 'NO')->count(),
            'all' => (clone $baseQuery)->count(),
        ];

        $query = clone $baseQuery;

        if ($status === 'pending') {
            $query->where(function ($q) {
                $q->whereNull('verified')->orWhere('verified', 'PENDING');
            });
        } elseif ($status === 'verified') {
            $query->whereIn('verified', ['YES', 'verified', '1', 'true']);
        } elseif ($status === 'rejected') {
            $query->where('verified', 'NO');
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('name_user', 'like', "%{$search}%");
            });
        }

        $users = $query->with('portfolios.attachments')
            ->latest()
            ->get([
                'id',
                'name',
                'last_name',
                'name_user',
                'email',
                'typeUser',
                'verified',
                'country',
                'phone_number',
                'jobTitle',
                'specialization',
                'bio',
                'skills',
                'tell_us_about',
                'admission_score',
                'admission_total',
                'admission_passed',
                'registration_completed_at',
                'profile',
                'created_at',
            ]);

        return response()->json([
            'users' => $users,
            'counts' => $counts,
        ]);
    }

    public function approve($id)
    {
        $user = User::findOrFail($id);

        if (strtolower((string) $user->typeUser) === 'admin') {
            return response()->json(['message' => 'Cannot modify admin account status.'], 400);
        }

        $oldStatus = $user->verified;
        $user->verified = 'YES';
        $user->save();

        if ($oldStatus !== 'YES') {
            try {
                Mail::to($user->email)->send(new UserVerifiedMail($user));
            } catch (\Throwable $e) {
                Log::warning('Failed to send user verification email: ' . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'User account has been verified and approved.',
            'user' => $user->fresh(),
        ]);
    }

    public function reject($id)
    {
        $user = User::findOrFail($id);

        if (strtolower((string) $user->typeUser) === 'admin') {
            return response()->json(['message' => 'Cannot modify admin account status.'], 400);
        }

        $oldStatus = $user->verified;
        $user->verified = 'NO';
        $user->save();

        $user->tokens()->delete();

        if ($oldStatus !== 'NO') {
            try {
                Mail::to($user->email)->send(new UserNotVerifiedMail($user));
            } catch (\Throwable $e) {
                Log::warning('Failed to send user rejection email: ' . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'User account has been rejected.',
            'user' => $user->fresh(),
        ]);
    }
}

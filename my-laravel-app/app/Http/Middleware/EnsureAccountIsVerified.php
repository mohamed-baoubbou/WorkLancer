<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAccountIsVerified
{
    /**
     * Ensure the authenticated user's account has been verified by an admin.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->isVerified()) {
            $status = strtoupper((string) ($user?->verified ?? 'PENDING'));

            return response()->json([
                'message' => $status === 'NO'
                    ? 'Your account verification was rejected by an administrator.'
                    : 'Your account is pending verification by an administrator.',
                'pending_verification' => $status !== 'NO',
                'verified_status' => $status,
            ], 403);
        }

        return $next($request);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Project;
use App\Models\Wallet;

class DashboardController extends Controller
{
    /**
     * Get statistics and wallet info for the dashboard.
     */
    public function getStats(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Project statistics for Clients
        $stats = null;
        if ($user->typeUser === 'client') {
            $stats = [
                'total'       => Project::where('user_id', $user->id)->count(),
                'draft'       => Project::where('user_id', $user->id)->where('status', 'draft')->count(),
                'submitted'   => Project::where('user_id', $user->id)->where('status', 'submitted')->count(),
                'open'        => Project::where('user_id', $user->id)->where('status', 'open')->count(),
                'in_progress' => Project::where('user_id', $user->id)->where('status', 'in_progress')->count(),
                'completed'   => Project::where('user_id', $user->id)->where('status', 'completed')->count(),
                'closed'      => Project::where('user_id', $user->id)->where('status', 'closed')->count(),
                'cancelled'   => Project::where('user_id', $user->id)->where('status', 'cancelled')->count(),
                'rejected'    => Project::where('user_id', $user->id)->where('status', 'rejected')->count(),
            ];
        } else if ($user->typeUser === 'freelancer') {
            // Auto-sync competing applications for this freelancer
            \App\Services\ProjectApplicationService::syncForFreelancer($user->id);

            // Monthly Offers Stats
            $startOfMonth = now()->startOfMonth();
            $monthlySubmitted = \DB::table('project_user')
                ->where('user_id', $user->id)
                ->where('created_at', '>=', $startOfMonth)
                ->count();
            
            $monthlyAccepted = \DB::table('project_user')
                ->where('user_id', $user->id)
                ->where('status', 'accepted')
                ->where('created_at', '>=', $startOfMonth)
                ->count();

            // Project Application Status Statistics
            $applications = \DB::table('project_user')
                ->join('projects', 'project_user.project_id', '=', 'projects.id')
                ->leftJoin('project_workings', 'projects.id', '=', 'project_workings.project_id')
                ->where('project_user.user_id', $user->id)
                ->select(
                    'project_user.status as app_status', 
                    'projects.status as proj_status',
                    'project_workings.freelancer_id as assigned_freelancer_id',
                    'project_workings.status as working_status'
                )
                ->get();

            $waiting = 0;
            $inProgress = 0;
            $completed = 0;
            $cancelled = 0;
            $rejected = 0;

            foreach ($applications as $app) {
                if ($app->app_status === 'rejected') {
                    $rejected++;
                } else if ($app->proj_status === 'cancelled') {
                    $cancelled++;
                } else if ($app->assigned_freelancer_id) {
                    if ((int) $app->assigned_freelancer_id === (int) $user->id) {
                        if ($app->proj_status === 'completed' || $app->working_status === 'completed') {
                            $completed++;
                        } else {
                            $inProgress++;
                        }
                    } else {
                        $rejected++;
                    }
                } else if ($app->proj_status === 'completed') {
                    if ($app->app_status === 'accepted') {
                        $completed++;
                    } else {
                        $rejected++;
                    }
                } else if ($app->proj_status === 'closed') {
                    $rejected++;
                } else if ($app->proj_status === 'in_progress') {
                    // Project is in progress with someone else
                    $rejected++;
                } else if ($app->app_status === 'applied' && $app->proj_status === 'open') {
                    $waiting++;
                }
            }

            $stats = [
                'monthly_submitted' => $monthlySubmitted,
                'monthly_accepted'  => $monthlyAccepted,
                'waiting'           => $waiting,
                'in_progress'       => $inProgress,
                'completed'         => $completed,
                'cancelled'         => $cancelled,
                'rejected'          => $rejected,
                'total_apps'        => $applications->count(),
                'portfolio_count'   => \App\Models\Portfolio::where('user_id', $user->id)->count(),
            ];
        }

        // Wallet data
        $wallet = $user->wallet;
        if (!$wallet) {
            // Auto-initialize wallet if it doesn't exist
            $wallet = Wallet::create([
                'user_id' => $user->id,
                'total_balance' => 0.00,
                'available_balance' => 0.00,
                'pending_balance' => 0.00,
                'withdrawable_balance' => 0.00,
            ]);
        }

        return response()->json([
            'user' => $user,
            'stats' => $stats,
            'wallet' => $wallet,
        ]);
    }
}

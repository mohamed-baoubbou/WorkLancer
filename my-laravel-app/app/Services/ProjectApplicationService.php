<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Contract;
use App\Models\ProjectWorking;
use App\Models\project_user;
use App\Models\Notification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProjectApplicationService
{
    /**
     * Reject competing applications for a project when it is in progress with a freelancer.
     *
     * @param Project|int $project
     * @param int|null $hiredFreelancerId
     * @return int Number of newly rejected applications
     */
    public static function rejectCompetingApplications($project, ?int $hiredFreelancerId = null): int
    {
        if (is_numeric($project)) {
            $project = Project::find($project);
        }

        if (!$project) {
            return 0;
        }

        // If hired freelancer is not specified, determine from existing records
        if (!$hiredFreelancerId) {
            $hiredFreelancerId = self::determineHiredFreelancerId($project);
        }

        if (!$hiredFreelancerId) {
            return 0;
        }

        return DB::transaction(function () use ($project, $hiredFreelancerId) {
            // 1. Ensure the hired freelancer's application status is 'accepted' if present
            project_user::where('project_id', $project->id)
                ->where('user_id', $hiredFreelancerId)
                ->where('status', '!=', 'accepted')
                ->update(['status' => 'accepted']);

            // 2. Ensure ProjectWorking record exists and is in_progress
            ProjectWorking::updateOrCreate(
                ['project_id' => $project->id],
                [
                    'freelancer_id' => $hiredFreelancerId,
                    'client_id' => $project->user_id,
                    'status' => 'in_progress',
                ]
            );

            // 3. Find all other freelancers who previously applied to this project and are not yet rejected
            $competingApplications = project_user::where('project_id', $project->id)
                ->where('user_id', '!=', $hiredFreelancerId)
                ->where('status', '!=', 'rejected')
                ->get();

            $rejectedCount = 0;

            foreach ($competingApplications as $app) {
                $app->update(['status' => 'rejected']);
                $rejectedCount++;

                // Notify competing freelancer that project was awarded to another freelancer
                try {
                    Notification::create([
                        'user_id' => $app->user_id,
                        'sender_id' => $project->user_id,
                        'type' => 'application_rejected',
                        'notifiable_type' => Project::class,
                        'notifiable_id' => $project->id,
                        'data' => [
                            'message' => 'Your application for project "' . $project->title . '" has been automatically rejected because another freelancer was hired.',
                            'project_id' => $project->id,
                        ],
                    ]);
                } catch (\Throwable $e) {
                    Log::warning('Failed to create rejection notification: ' . $e->getMessage());
                }
            }

            return $rejectedCount;
        });
    }

    /**
     * Determine the hired freelancer ID for a project.
     */
    public static function determineHiredFreelancerId(Project $project): ?int
    {
        // 1. Check ProjectWorking
        $workingFreelancerId = ProjectWorking::where('project_id', $project->id)
            ->value('freelancer_id');
        if ($workingFreelancerId) {
            return (int) $workingFreelancerId;
        }

        // 2. Check active or accepted contracts
        $contractFreelancerId = Contract::where('project_id', $project->id)
            ->whereIn('status', ['active', 'funded', 'submitted', 'completed'])
            ->latest()
            ->value('freelancer_id');
        if ($contractFreelancerId) {
            return (int) $contractFreelancerId;
        }

        // 3. Check accepted application in project_user
        $acceptedFreelancerId = project_user::where('project_id', $project->id)
            ->where('status', 'accepted')
            ->value('user_id');
        if ($acceptedFreelancerId) {
            return (int) $acceptedFreelancerId;
        }

        return null;
    }

    /**
     * Sync applications for all in-progress projects across the whole system.
     *
     * @return int Total rejected applications across all projects
     */
    public static function syncAllInProgressProjects(): int
    {
        $inProgressProjects = Project::where('status', 'in_progress')->get();
        $totalRejected = 0;

        foreach ($inProgressProjects as $project) {
            $totalRejected += self::rejectCompetingApplications($project);
        }

        return $totalRejected;
    }

    /**
     * Sync applications specifically for a freelancer.
     */
    public static function syncForFreelancer(int $userId): void
    {
        // Find all applications where this freelancer applied and status is not yet rejected
        $applications = project_user::where('user_id', $userId)
            ->where('status', '!=', 'rejected')
            ->get();

        foreach ($applications as $app) {
            $project = Project::find($app->project_id);
            if (!$project) {
                continue;
            }

            // If the project is in progress with another freelancer
            if ($project->status === 'in_progress') {
                $hiredFreelancerId = self::determineHiredFreelancerId($project);
                if ($hiredFreelancerId && $hiredFreelancerId !== $userId) {
                    self::rejectCompetingApplications($project, $hiredFreelancerId);
                }
            } else if ($project->status === 'closed' || $project->status === 'completed') {
                $hiredFreelancerId = self::determineHiredFreelancerId($project);
                if ($hiredFreelancerId && $hiredFreelancerId !== $userId) {
                    $app->update(['status' => 'rejected']);
                }
            }
        }
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class project_userController extends Controller
{
    public function apply(Request $request, $projectId)
    {
        $request->validate([
            'cover_letter' => 'required|string|max:1000',
            'duration_days' => 'required|integer|min:1',
            'price_offer' => 'required|numeric|min:1',
        ]);

        $project = \App\Models\Project::findOrFail($projectId);

        // Prevent owner from applying to their own project
        if ($project->user_id === auth()->id()) {
            return response()->json(['message' => 'You cannot apply to your own project.'], 403);
        }

        // Prevent applying to closed or in-progress projects
        if ($project->status === 'closed' || $project->status === 'in_progress') {
            return response()->json(['message' => 'This project is already closed or in progress with another freelancer.'], 403);
        }

        // Check if user already applied
        $existing = \DB::table('project_user')
            ->where('project_id', $projectId)
            ->where('user_id', auth()->id())
            ->first();

        if ($existing) {
            return response()->json(['message' => 'You have already applied to this project.'], 422);
        }

        $project->applicants()->attach(auth()->id(), [
            'cover_letter' => $request->cover_letter,
            'duration_days' => $request->duration_days,
            'price_offer' => $request->price_offer,
            'status' => 'applied',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Send notification to project owner
        \App\Models\Notification::create([
            'user_id' => $project->user_id,
            'sender_id' => auth()->id(),
            'type' => 'new_application',
            'notifiable_type' => \App\Models\Project::class,
            'notifiable_id' => $project->id,
            'data' => [
                'message' => 'New application for your project: ' . $project->title,
                'project_id' => $project->id,
                'offer_amount' => $request->price_offer,
            ],
        ]);
        return response()->json([
            'message' => 'Proposal submitted successfully!',
        ]);
    }

    public function myOffers(Request $request)
    {
        $user = auth()->user();
        
        // Auto-sync competing applications for this freelancer
        \App\Services\ProjectApplicationService::syncForFreelancer($user->id);

        $offers = \App\Models\Project::whereHas('applicants', function($q) use ($user) {
            $q->where('user_id', $user->id);
        })
        ->with(['applicants' => function($q) use ($user) {
            $q->where('user_id', $user->id);
        }, 'user', 'projectWorking']) // Load owner and working assignment
        ->get()
        ->map(function($project) use ($user) {
            $application = $project->applicants->first();
            $working = $project->projectWorking;
            
            // Resolve display status using actual project status as source of truth
            $displayStatus = $project->status;
            
            if ($application && $application->pivot->status === 'rejected') {
                $displayStatus = 'rejected';
            } else if ($project->status === 'completed') {
                $hiredId = $working?->freelancer_id
                    ?? \App\Services\ProjectApplicationService::determineHiredFreelancerId($project);
                if ($hiredId && (int) $hiredId !== (int) $user->id) {
                    $displayStatus = 'rejected';
                } else {
                    $displayStatus = 'completed';
                }
            } else if ($working) {
                if ((int) $working->freelancer_id !== (int) $user->id) {
                    $displayStatus = 'rejected';
                } else {
                    $displayStatus = $working->status === 'in_progress' ? 'in_progress' : 'completed';
                }
            } else if ($project->status === 'in_progress') {
                $hiredId = \App\Services\ProjectApplicationService::determineHiredFreelancerId($project);
                if ($hiredId && (int) $hiredId !== (int) $user->id) {
                    $displayStatus = 'rejected';
                } else if ($hiredId && (int) $hiredId === (int) $user->id) {
                    $displayStatus = 'in_progress';
                }
            } else if ($project->status === 'closed') {
                $displayStatus = 'rejected';
            }

            return [
                'id' => $project->id,
                'title' => $project->title,
                'description' => $project->description,
                'owner' => $project->user->name ,
                'ownerLastName' =>$project->user->last_name,
                'owner_profile' => $project->user->profile,
                'status' => $displayStatus,
                'price_offer' => $application->pivot->price_offer,
                'duration_days' => $application->pivot->duration_days,
                'applied_at' => $application->pivot->created_at,
            ];
        })
        ->sortByDesc('applied_at')
        ->values();

        return response()->json([
            'offers' => $offers
        ]);
    }
}

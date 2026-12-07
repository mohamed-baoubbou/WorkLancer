<?php

namespace App\Http\Controllers;

use App\Models\Contract;
use App\Models\Delivery;
use App\Models\Project;
use App\Models\ProjectWorking;
use App\Models\Rating;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RatingController extends Controller
{
    /**
     * Determine whether a freelancer completed an approved/completed project.
     */
    private function isCompletedFreelancerOnProject(Project $project, int $freelancerId): bool
    {
        if ($project->status !== 'completed') {
            return false;
        }

        // 1. Approved delivery by this freelancer
        $hasApprovedDelivery = Delivery::where('project_id', $project->id)
            ->where('freelancer_id', $freelancerId)
            ->where('status', 'approved')
            ->exists();

        if ($hasApprovedDelivery) {
            return true;
        }

        // 2. Completed contract with this freelancer
        $hasCompletedContract = Contract::where('project_id', $project->id)
            ->where('freelancer_id', $freelancerId)
            ->where('status', 'completed')
            ->exists();

        if ($hasCompletedContract) {
            return true;
        }

        // 3. ProjectWorking record assigned to this freelancer
        $hasWorkingRecord = ProjectWorking::where('project_id', $project->id)
            ->where('freelancer_id', $freelancerId)
            ->exists();

        if ($hasWorkingRecord) {
            return true;
        }

        // 4. Accepted applicant on this completed project
        return DB::table('project_user')
            ->where('project_id', $project->id)
            ->where('user_id', $freelancerId)
            ->where('status', 'accepted')
            ->exists();
    }

    /**
     * Get completed projects between the authenticated client and a freelancer
     * that have not yet been rated by this client.
     */
    public function ratableProjects(Request $request, $freelancerId)
    {
        $client = $request->user();
        $freelancer = User::findOrFail($freelancerId);

        if ((int) $client->id === (int) $freelancer->id) {
            return response()->json([
                'ratable_projects' => [],
                'completed_projects_count' => 0,
                'already_rated_count' => 0,
            ]);
        }

        $completedProjects = Project::where('user_id', $client->id)
            ->where('status', 'completed')
            ->latest()
            ->get()
            ->filter(fn (Project $project) => $this->isCompletedFreelancerOnProject($project, (int) $freelancer->id))
            ->values();

        $ratedProjectIds = Rating::where('rater_id', $client->id)
            ->where('ratee_id', $freelancer->id)
            ->pluck('project_id')
            ->toArray();

        $ratableProjects = $completedProjects
            ->reject(fn (Project $project) => in_array($project->id, $ratedProjectIds))
            ->map(fn (Project $project) => [
                'id' => $project->id,
                'title' => $project->title,
                'status' => $project->status,
                'updated_at' => $project->updated_at,
            ])
            ->values();

        return response()->json([
            'ratable_projects' => $ratableProjects,
            'completed_projects_count' => $completedProjects->count(),
            'already_rated_count' => $completedProjects->count() - $ratableProjects->count(),
        ]);
    }

    /**
     * Submit a new rating for a completed project.
     */
    public function store(Request $request, $projectId)
    {
        $project = Project::findOrFail($projectId);
        $user = $request->user();

        // Enforce: project must be completed (not in_progress, open, submitted, etc.)
        if ($project->status !== 'completed') {
            return response()->json([
                'message' => 'Ratings can only be submitted for completed and approved projects.'
            ], 422);
        }

        $validated = $request->validate([
            'ratee_id' => 'required|integer|exists:users,id',
            'rating' => 'nullable|numeric|min:1|max:5',
            'professionalism' => 'required_without:rating|numeric|min:1|max:5',
            'communication' => 'required_without:rating|numeric|min:1|max:5',
            'quality' => 'required_without:rating|numeric|min:1|max:5',
            'expertise' => 'required_without:rating|numeric|min:1|max:5',
            'deadline' => 'required_without:rating|numeric|min:1|max:5',
            'repeat_hire' => 'required_without:rating|numeric|min:1|max:5',
            'review_text' => 'nullable|string|max:2000',
            'comment' => 'nullable|string|max:2000',
        ]);

        if ((int) $validated['ratee_id'] === (int) $user->id) {
            return response()->json([
                'message' => 'You cannot rate yourself.'
            ], 422);
        }

        $hasCriteria = isset(
            $validated['professionalism'],
            $validated['communication'],
            $validated['quality'],
            $validated['expertise'],
            $validated['deadline'],
            $validated['repeat_hire']
        );

        if (!isset($validated['rating']) && !$hasCriteria) {
            return response()->json([
                'message' => 'Please provide a star rating between 1 and 5.'
            ], 422);
        }

        $isClient = (int) $project->user_id === (int) $user->id;
        $rateeId = (int) $validated['ratee_id'];

        if ($isClient) {
            // Client rating the freelancer who completed this project
            if (!$this->isCompletedFreelancerOnProject($project, $rateeId)) {
                return response()->json([
                    'message' => 'You can only rate freelancers who completed an approved project with you.'
                ], 403);
            }
            $ratingType = 'client_to_freelancer';
        } else {
            // Freelancer rating the client of this completed project
            if ((int) $project->user_id !== $rateeId || !$this->isCompletedFreelancerOnProject($project, (int) $user->id)) {
                return response()->json([
                    'message' => 'You are not authorized to rate this user for this project.'
                ], 403);
            }
            $ratingType = 'freelancer_to_client';
        }

        // Prevent duplicate ratings for the same (project, rater, ratee)
        $existingRating = Rating::where('project_id', $project->id)
            ->where('rater_id', $user->id)
            ->where('ratee_id', $rateeId)
            ->exists();

        if ($existingRating) {
            return response()->json([
                'message' => 'You have already rated this user for this project.'
            ], 409);
        }

        $baseStar = isset($validated['rating']) ? (float) $validated['rating'] : null;
        $reviewText = $validated['review_text'] ?? $validated['comment'] ?? null;

        try {
            $rating = Rating::create([
                'project_id' => $project->id,
                'rater_id' => $user->id,
                'ratee_id' => $rateeId,
                'rating_type' => $ratingType,
                'professionalism' => $validated['professionalism'] ?? $baseStar,
                'communication' => $validated['communication'] ?? $baseStar,
                'quality' => $validated['quality'] ?? $baseStar,
                'expertise' => $validated['expertise'] ?? $baseStar,
                'deadline' => $validated['deadline'] ?? $baseStar,
                'repeat_hire' => $validated['repeat_hire'] ?? $baseStar,
                'review_text' => $reviewText,
            ]);
        } catch (QueryException $e) {
            // Enforce DB unique constraint safety against race conditions
            if ($e->getCode() === '23000') {
                return response()->json([
                    'message' => 'You have already rated this user for this project.'
                ], 409);
            }
            throw $e;
        }

        $ratee = User::find($rateeId);

        return response()->json([
            'message' => 'Rating submitted successfully.',
            'rating' => $rating->load(['rater:id,name,last_name,profile,typeUser', 'project:id,title,status']),
            'average_rating' => $ratee ? round((float) $ratee->average_rating, 2) : 0,
            'total_ratings' => $ratee ? $ratee->received_ratings_count : 0,
        ], 201);
    }

    /**
     * Update an existing rating.
     */
    public function update(Request $request, $id)
    {
        $rating = Rating::findOrFail($id);

        if ((int) $rating->rater_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'You are not authorized to update this rating.'], 403);
        }

        $validated = $request->validate([
            'professionalism' => 'numeric|min:1|max:5',
            'communication' => 'numeric|min:1|max:5',
            'quality' => 'numeric|min:1|max:5',
            'expertise' => 'numeric|min:1|max:5',
            'deadline' => 'numeric|min:1|max:5',
            'repeat_hire' => 'numeric|min:1|max:5',
            'review_text' => 'nullable|string|max:2000',
        ]);

        $rating->update($validated);

        return response()->json([
            'message' => 'Rating updated successfully.',
            'rating' => $rating
        ]);
    }

    /**
     * Get all ratings for a project.
     */
    public function projectRatings($projectId)
    {
        $ratings = Rating::with(['rater:id,name,last_name,profile', 'ratee:id,name,last_name,profile'])
            ->where('project_id', $projectId)
            ->get();

        return response()->json([
            'ratings' => $ratings
        ]);
    }

    /**
     * Get user's received ratings and their average.
     */
    public function userRatings($userId)
    {
        $user = User::findOrFail($userId);

        $ratings = Rating::with(['rater:id,name,last_name,profile,typeUser', 'project:id,title,status'])
            ->where('ratee_id', $userId)
            ->latest()
            ->get();

        return response()->json([
            'user_id' => $user->id,
            'average_rating' => round((float) $user->average_rating, 2),
            'total_ratings' => $ratings->count(),
            'ratings' => $ratings
        ]);
    }
}

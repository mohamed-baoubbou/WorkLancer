<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Rating;
use App\Models\User;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    /**
     * Submit a new rating for a project.
     */
    public function store(Request $request, $projectId)
    {
        $project = Project::with('applicants')->findOrFail($projectId);
        $user = $request->user();

        // Project must be closed or completed to be rated
        if (!in_array($project->status, ['closed', 'completed'])) {
            return response()->json([
                'message' => 'Ratings can only be submitted for closed or completed projects.'
            ], 400);
        }

        $validated = $request->validate([
            'ratee_id' => 'required|exists:users,id',
            'professionalism' => 'required|numeric|min:0|max:5',
            'communication' => 'required|numeric|min:0|max:5',
            'quality' => 'required|numeric|min:0|max:5',
            'expertise' => 'required|numeric|min:0|max:5',
            'deadline' => 'required|numeric|min:0|max:5',
            'repeat_hire' => 'required|numeric|min:0|max:5',
            'review_text' => 'nullable|string',
        ]);

        // Check if the user is part of the project
        $isClient = $project->user_id === $user->id;
        $isFreelancer = $project->applicants()->where('user_id', $user->id)->exists();
        
        if (!$isClient && !$isFreelancer) {
            return response()->json([
                'message' => 'You must be the client or a freelancer on this project to submit a rating.'
            ], 403);
        }

        // Determine rating type and validate ratee
        $ratingType = null;
        if ($isClient) {
            // Client rating a freelancer
            $freelancer = clone $project->applicants()->where('user_id', $validated['ratee_id'])->first();
            if (!$freelancer) {
                return response()->json(['message' => 'The user you are trying to rate did not apply to this project.'], 400);
            }
            $ratingType = 'client_to_freelancer';
        } else {
            // Freelancer rating the client
            if ($project->user_id !== (int)$validated['ratee_id']) {
                return response()->json(['message' => 'As a freelancer, you can only rate the project client.'], 400);
            }
            $ratingType = 'freelancer_to_client';
        }

        // Prevent duplicate ratings
        $existingRating = Rating::where('project_id', $project->id)
            ->where('rater_id', $user->id)
            ->where('ratee_id', $validated['ratee_id'])
            ->first();

        if ($existingRating) {
            return response()->json([
                'message' => 'You have already rated this user for this project.'
            ], 400);
        }

        $rating = Rating::create([
            'project_id' => $project->id,
            'rater_id' => $user->id,
            'ratee_id' => $validated['ratee_id'],
            'rating_type' => $ratingType,
            'professionalism' => $validated['professionalism'],
            'communication' => $validated['communication'],
            'quality' => $validated['quality'],
            'expertise' => $validated['expertise'],
            'deadline' => $validated['deadline'],
            'repeat_hire' => $validated['repeat_hire'],
            'review_text' => $validated['review_text'] ?? null,
        ]);

        return response()->json([
            'message' => 'Rating submitted successfully.',
            'rating' => $rating
        ], 201);
    }

    /**
     * Update an existing rating.
     */
    public function update(Request $request, $id)
    {
        $rating = Rating::findOrFail($id);
        
        if ($rating->rater_id !== $request->user()->id) {
            return response()->json(['message' => 'You are not authorized to update this rating.'], 403);
        }

        $validated = $request->validate([
            'professionalism' => 'numeric|min:0|max:5',
            'communication' => 'numeric|min:0|max:5',
            'quality' => 'numeric|min:0|max:5',
            'expertise' => 'numeric|min:0|max:5',
            'deadline' => 'numeric|min:0|max:5',
            'repeat_hire' => 'numeric|min:0|max:5',
            'review_text' => 'nullable|string',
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
        
        $ratings = Rating::with(['rater:id,name,last_name,profile', 'project:id,title'])
            ->where('ratee_id', $userId)
            ->latest()
            ->get();

        return response()->json([
            'user_id' => $user->id,
            'average_rating' => $user->average_rating,
            'total_ratings' => $ratings->count(),
            'ratings' => $ratings
        ]);
    }
}

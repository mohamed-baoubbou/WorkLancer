<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Project;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    /**
     * List all projects with sorting and pagination.
     */
    public function index(Request $request)
    {
        $query = Project::with(['user', 'skills'])
            ->withCount('applicants')
            ->where('status', 'open');

        // Search
        if ($request->search) {
            $query->where('title', 'like', '%' . $request->search . '%')
                ->orWhere('description', 'like', '%' . $request->search . '%');
        }

        // Category Filter (multi-select dynamic via skills)
        if ($request->category_ids) {
            $categoryIds = is_array($request->category_ids) ? $request->category_ids : explode(',', $request->category_ids);
            $query->whereHas('skills', function($q) use ($categoryIds) {
                $q->whereIn('skills.category_id', $categoryIds);
            });
        }

        // Budget Range Filter
        if ($request->budget_min) {
            $query->where('budget_max', '>=', $request->budget_min);
        }
        if ($request->budget_max) {
            $query->where('budget_min', '<=', $request->budget_max);
        }

        // Proposals Count Filter
        if ($request->proposals_min || $request->proposals_max) {
            $query->having('applicants_count', '>=', $request->proposals_min ?? 0);
            if ($request->proposals_max) {
                $query->having('applicants_count', '<=', $request->proposals_max);
            }
        }

        // Sorting
        if ($request->sort_by === 'matches') {
            // "Best Matches" - projects with most applications
            $query->withCount('applicants')
                ->orderBy('applicants_count', 'desc');
        } else {
            // "Most Recent" - default
            $query->latest();
        }

        $projects = $query->paginate(25);

        return response()->json([
            'projects' => $projects->items(),
            'pagination' => [
                'total' => $projects->total(),
                'per_page' => $projects->perPage(),
                'current_page' => $projects->currentPage(),
                'last_page' => $projects->lastPage(),
            ],
        ]);
    }

    /**
     * Store a new project.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'         => 'required|string|max:255',
            'description'   => 'required|string',
            'budget_min'    => 'nullable|numeric|min:0',
            'budget_max'    => 'nullable|numeric|min:0',
            'duration_days' => 'nullable|integer|min:1',
            'deadline'      => 'nullable|date',
            'skills'        => 'nullable|array',
            'skills.*'      => 'integer|exists:skills,id',
        ]);

        // Get user from token
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Generate a unique slug from the title
        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug;
        $counter = 1;
        while (Project::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter++;
        }

        $project = Project::create([
            'user_id'       => $user->id,
            'title'         => $validated['title'],
            'slug'          => $slug,
            'description'   => $validated['description'],
            'status'        => $request->status ?? 'submitted',
            'budget_min'    => $validated['budget_min'] ?? null,
            'budget_max'    => $validated['budget_max'] ?? null,
            'duration_days' => $validated['duration_days'] ?? null,
            'deadline'      => $validated['deadline'] ?? null,
        ]);

        // Attach skills
        if (!empty($validated['skills'])) {
            $project->skills()->attach($validated['skills']);
        }

        return response()->json([
            'message' => 'Project created successfully.',
            'project' => $project->load('skills'),
        ], 201);
    }

    /**
     * List all projects with 'submitted' status.
     */
    public function indexSubmitted()
    {
        $projects = Project::with(['user', 'skills'])
            ->where('status', 'submitted')
            ->latest()
            ->get();

        return response()->json([
            'projects' => $projects,
        ]);
    }

    /**
     * Approve a project (set status to 'open').
     */
    public function approve($id)
    {
        $project = Project::findOrFail($id);
        $project->update(['status' => 'open']);

        // Send notification to project owner
        \App\Models\Notification::create([
            'user_id' => $project->user_id,
            'sender_id' => auth()->id(), // Admin
            'type' => 'project_approved',
            'notifiable_type' => Project::class,
            'notifiable_id' => $project->id,
            'data' => [
                'message' => 'Your project "' . $project->title . '" has been approved!',
                'project_id' => $project->id,
            ],
        ]);

        return response()->json([
            'message' => 'Project approved and is now open.',
            'project' => $project,
        ]);
    }

    /**
     * Reject a project (set status to 'rejected').
     */
    public function reject($id)
    {
        $project = Project::findOrFail($id);
        $project->update(['status' => 'rejected']);

        // Send notification to project owner
        \App\Models\Notification::create([
            'user_id' => $project->user_id,
            'sender_id' => auth()->id(), // Admin
            'type' => 'project_rejected',
            'notifiable_type' => Project::class,
            'notifiable_id' => $project->id,
            'data' => [
                'message' => 'Your project "' . $project->title . '" has been rejected.',
                'project_id' => $project->id,
            ],
        ]);

        return response()->json([
            'message' => 'Project has been rejected.',
            'project' => $project,
        ]);
    }

    /**
     * Withdraw a project (set status back to 'draft').
     */
    public function withdraw($id, Request $request)
    {
        $project = Project::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($project->status !== 'submitted') {
            return response()->json([
                'message' => 'Only submitted projects can be withdrawn.',
            ], 400);
        }

        $project->update(['status' => 'draft']);

        return response()->json([
            'message' => 'Project saved as draft.',
            'project' => $project,
        ]);
    }

    /**
     * Cancel a project (set status to 'cancelled').
     */
    public function cancel($id, Request $request)
    {
        $project = Project::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($project->status !== 'submitted') {
            return response()->json([
                'message' => 'Only submitted projects can be cancelled.',
            ], 400);
        }

        $project->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Project has been cancelled.',
            'project' => $project,
        ]);
    }

    /**
     * Close a project (set status to 'closed').
     */
    public function close($id, Request $request)
    {
        $project = Project::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($project->status === 'closed') {
            return response()->json([
                'message' => 'This project is already closed.',
            ], 400);
        }

        $project->update(['status' => 'closed']);

        return response()->json([
            'message' => 'Project has been closed successfully.',
            'project' => $project,
        ]);
    }

    /**
     * Publish a project (set status to 'submitted').
     */
    public function publish($id, Request $request)
    {
        $project = Project::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($project->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft projects can be published.',
            ], 400);
        }

        $project->update(['status' => 'submitted']);

        return response()->json([
            'message' => 'Project published successfully and is now under review.',
            'project' => $project,
        ]);
    }

    /**
     * Display the specified project.
     */
    public function show($id)
    {
        $project = Project::with(['user', 'skills', 'applicants'])
            ->withCount('applicants')
            ->findOrFail($id);

        return response()->json([
            'project' => $project,
        ]);
    }

    /**
     * Get all skills grouped by category.
     */
    public function getSkills()
    {
        $skills = Skill::with('category')->get();

        return response()->json([
            'skills' => $skills,
        ]);
    }

    public function myProjects($id)
    {
        $projects = Project::where('user_id', $id)
            ->with(['user', 'skills'])
            ->latest()
            ->get();

        return response()->json([
            'projects' => $projects,
        ]);
    }
}

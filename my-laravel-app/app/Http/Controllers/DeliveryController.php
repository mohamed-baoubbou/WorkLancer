<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Delivery;
use App\Models\Contract;
use App\Models\Project;
use App\Models\Notification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class DeliveryController extends Controller
{
    /**
     * Submit a delivery (Freelancer only) - supports both contract-based and project-based deliveries
     */
    public function store(Request $request, $projectId)
    {
        try {
            Log::info('Delivery submission started', [
                'project_id' => $projectId,
                'user_id' => auth()->id(),
                'has_file' => $request->hasFile('file'),
                'file_size' => $request->hasFile('file') ? $request->file('file')->getSize() : 0,
            ]);

            if ($request->hasFile('file') && !$request->file('file')->isValid()) {
                $uploadError = $request->file('file')->getErrorMessage();
                Log::warning('PHP file upload error before validation', [
                    'error_code' => $request->file('file')->getError(),
                    'error_message' => $uploadError,
                    'upload_max_filesize' => ini_get('upload_max_filesize'),
                    'post_max_size' => ini_get('post_max_size'),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Failed to submit delivery: ' . $uploadError . ' (Server upload_max_filesize=' . ini_get('upload_max_filesize') . ', post_max_size=' . ini_get('post_max_size') . ')',
                ], 422);
            }

            $request->validate([
                'file' => 'required|file|mimes:zip|max:51200', // Max 50MB
                'live_url' => 'nullable|url',
                'message' => 'nullable|string|max:1000',
                'contract_id' => 'nullable|exists:contracts,id', // Optional contract ID
            ]);

            Log::info('Validation passed');

            $project = Project::with('user')->findOrFail($projectId);
            
            Log::info('Project loaded', [
                'project_id' => $project->id,
                'project_title' => $project->title,
                'owner_id' => $project->user_id,
            ]);
            
            // Check if there's a contract
            $contract = null;
            if ($request->contract_id) {
                $contract = Contract::with(['project', 'client'])->find($request->contract_id);
            }

            // Authorization: Check if user is assigned freelancer
            // For contract-based: check contract freelancer_id
            // For project-based: check project_user pivot table
            $isAuthorized = false;
            
            if ($contract && $contract->freelancer_id === auth()->id()) {
                $isAuthorized = true;
            } else {
                // Check if freelancer is assigned to project
                $projectUser = DB::table('project_user')
                    ->where('project_id', $projectId)
                    ->where('user_id', auth()->id())
                    ->first();
                
                if ($projectUser) {
                    $isAuthorized = true;
                }
            }

            Log::info('Authorization check', [
                'is_authorized' => $isAuthorized,
                'has_contract' => $contract !== null,
                'has_project_user' => isset($projectUser),
            ]);

            if (!$isAuthorized) {
                Log::warning('Unauthorized delivery attempt', [
                    'user_id' => auth()->id(),
                    'project_id' => $projectId,
                ]);
                return response()->json(['message' => 'Unauthorized. Only assigned freelancers can submit deliveries.'], 403);
            }

            return DB::transaction(function () use ($request, $project, $contract) {
                Log::info('Starting transaction');
                
                // Handle file upload
                $file = $request->file('file');
                $filename = time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('deliveries/' . $project->id, $filename, 'private');

                Log::info('File stored', [
                    'path' => $path,
                    'filename' => $filename,
                ]);

                // Get current version number
                $latestDelivery = Delivery::where('project_id', $project->id)
                    ->where('freelancer_id', auth()->id())
                    ->latest()
                    ->first();
                $version = $latestDelivery ? $latestDelivery->version + 1 : 1;

                Log::info('Version calculated', ['version' => $version]);

                // Create delivery
                $deliveryData = [
                    'contract_id' => $contract ? $contract->id : null,
                    'project_id' => $project->id,
                    'freelancer_id' => auth()->id(),
                    'file_path' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'live_url' => $request->live_url,
                    'message' => $request->message,
                    'status' => 'pending',
                    'version' => $version,
                ];

                Log::info('Creating delivery with data', $deliveryData);

                $delivery = Delivery::create($deliveryData);

                Log::info('Delivery created successfully', [
                    'delivery_id' => $delivery->id,
                    'project_id' => $delivery->project_id,
                ]);

                // Create notification for client (project owner)
                Notification::create([
                    'user_id' => $project->user_id,
                    'sender_id' => auth()->id(),
                    'type' => 'delivery_submitted',
                    'notifiable_type' => Delivery::class,
                    'notifiable_id' => $delivery->id,
                    'data' => [
                        'message' => 'New delivery submitted for project: ' . $project->title,
                        'project_id' => $project->id,
                        'contract_id' => $contract ? $contract->id : null,
                        'delivery_id' => $delivery->id,
                        'version' => $version,
                    ],
                ]);

                Log::info('Notification created');

                return response()->json([
                    'success' => true,
                    'message' => 'Delivery submitted successfully',
                    'delivery' => $delivery->load('project', 'freelancer')
                ], 201);
            });
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed: ' . $e->getMessage(),
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Delivery submission failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'project_id' => $projectId,
                'user_id' => auth()->id(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to submit delivery: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get deliveries for a project (supports both contract-based and project-based)
     */
    public function index($projectId)
    {
        $project = Project::findOrFail($projectId);

        // Authorization: Check if user is project owner or assigned freelancer
        $isAuthorized = false;
        
        if ($project->user_id === auth()->id()) {
            // User is project owner (client)
            $isAuthorized = true;
        } else {
            // Check if user is assigned freelancer
            $projectUser = DB::table('project_user')
                ->where('project_id', $projectId)
                ->where('user_id', auth()->id())
                ->first();
            
            if ($projectUser) {
                $isAuthorized = true;
            }
        }

        if (!$isAuthorized) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $deliveries = Delivery::where('project_id', $projectId)
            ->with('freelancer')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'deliveries' => $deliveries,
            'project' => $project
        ]);
    }

    /**
     * Download delivery file (Client and Freelancer)
     */
    public function download($id)
    {
        $delivery = Delivery::with('project')->findOrFail($id);

        // Authorization: Project owner or delivery freelancer can download
        $isAuthorized = false;
        
        if ($delivery->project->user_id === auth()->id() || $delivery->freelancer_id === auth()->id()) {
            $isAuthorized = true;
        }

        if (!$isAuthorized) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        if (!Storage::disk('private')->exists($delivery->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('private')->download($delivery->file_path, $delivery->file_name);
    }

    /**
     * Accept delivery (Client only) - Automatically marks project as completed
     */
    public function accept($id)
    {
        $delivery = Delivery::with('project')->findOrFail($id);

        // Authorization: Only the project owner can accept
        if ($delivery->project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized. Only the project owner can accept deliveries.'], 403);
        }

        if ($delivery->status !== 'pending') {
            return response()->json(['message' => 'Delivery is already ' . $delivery->status], 400);
        }

        return DB::transaction(function () use ($delivery) {
            // 1. Update delivery status to approved
            $delivery->update(['status' => 'approved']);

            // 2. Update contract status if exists
            if ($delivery->contract_id) {
                $contract = Contract::find($delivery->contract_id);
                if ($contract) {
                    $contract->update(['status' => 'completed']);
                }
            } else {
                Contract::where('project_id', $delivery->project_id)
                    ->where('freelancer_id', $delivery->freelancer_id)
                    ->whereIn('status', ['active', 'funded', 'submitted'])
                    ->update(['status' => 'completed']);
            }

            // 3. Update project status to completed (VERY IMPORTANT)
            $delivery->project->update(['status' => 'completed']);

            // 3b. Sync project_workings status to completed for freelancer dashboard
            \App\Models\ProjectWorking::updateOrCreate(
                ['project_id' => $delivery->project_id],
                [
                    'freelancer_id' => $delivery->freelancer_id,
                    'client_id' => $delivery->project->user_id,
                    'status' => 'completed',
                ]
            );

            // 4. Notify freelancer
            Notification::create([
                'user_id' => $delivery->freelancer_id,
                'sender_id' => auth()->id(),
                'type' => 'delivery_accepted',
                'notifiable_type' => Delivery::class,
                'notifiable_id' => $delivery->id,
                'data' => [
                    'message' => 'Your delivery has been accepted! Project completed: ' . $delivery->project->title,
                    'project_id' => $delivery->project_id,
                    'contract_id' => $delivery->contract_id,
                    'delivery_id' => $delivery->id,
                ],
            ]);

            // 5. Notify client (confirmation)
            Notification::create([
                'user_id' => auth()->id(),
                'sender_id' => $delivery->freelancer_id,
                'type' => 'project_completed',
                'notifiable_type' => Project::class,
                'notifiable_id' => $delivery->project_id,
                'data' => [
                    'message' => 'Project completed: ' . $delivery->project->title,
                    'project_id' => $delivery->project_id,
                ],
            ]);

            return response()->json([
                'message' => 'Delivery accepted and project marked as completed',
                'delivery' => $delivery->fresh()->load('project'),
                'project_status' => 'completed'
            ]);
        });
    }

    /**
     * Request revision (Client only)
     */
    public function requestRevision(Request $request, $id)
    {
        $request->validate([
            'revision_note' => 'required|string|max:1000',
        ]);

        $delivery = Delivery::with('project')->findOrFail($id);

        // Authorization: Only the project owner can request revisions
        if ($delivery->project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized. Only the project owner can request revisions.'], 403);
        }

        if ($delivery->status !== 'pending') {
            return response()->json(['message' => 'Cannot request revision for delivery with status: ' . $delivery->status], 400);
        }

        return DB::transaction(function () use ($request, $delivery) {
            $delivery->update([
                'status' => 'revision_requested',
                'revision_note' => $request->revision_note,
            ]);

            // Notify freelancer
            Notification::create([
                'user_id' => $delivery->freelancer_id,
                'sender_id' => auth()->id(),
                'type' => 'revision_requested',
                'notifiable_type' => Delivery::class,
                'notifiable_id' => $delivery->id,
                'data' => [
                    'message' => 'Revision requested for project: ' . $delivery->project->title,
                    'project_id' => $delivery->project_id,
                    'contract_id' => $delivery->contract_id,
                    'delivery_id' => $delivery->id,
                    'revision_note' => $request->revision_note,
                ],
            ]);

            return response()->json([
                'message' => 'Revision requested successfully',
                'delivery' => $delivery->fresh()
            ]);
        });
    }
}

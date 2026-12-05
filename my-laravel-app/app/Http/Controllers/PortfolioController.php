<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Portfolio;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Process;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Illuminate\Support\Facades\Mail;
use App\Mail\UserVerifiedMail;
use App\Mail\UserNotVerifiedMail;

class PortfolioController extends Controller
{
    /**
     * Store a new portfolio item.
     * Accepts multipart/form-data with: title, description, image (file), user_id
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'required|image|max:6120', // max 6 MB
            'attachment' => 'nullable|file|max:10240', // max 10 MB
            'user_id' => 'required|integer|exists:users,id',
            'project_date' => 'nullable|date',
            'skills' => 'nullable|string|max:500',
        ]);

        // Generate a random filename to avoid duplicates
        $extension = $request->file('image')->getClientOriginalExtension();
        $randomName = Str::random(20) . '_' . time() . '.' . $extension;

        // Store the file in storage/app/public/portfolios/
        $path = $request->file('image')->storeAs('portfolios', $randomName, 'public');

        $filePath = null;
        if ($request->hasFile('attachment')) {
            $attachmentFile = $request->file('attachment');
            $attachmentName = Str::random(20) . '_' . time() . '.' . $attachmentFile->getClientOriginalExtension();
            $filePath = $attachmentFile->storeAs('portfolios/files', $attachmentName, 'public');
        }

        $portfolio = Portfolio::create([
            'user_id' => $request->user_id,
            'title' => $request->title,
            'description' => $request->description,
            'project_date' => $request->project_date,
            'skills' => $request->skills,
            'image_path' => $path, // e.g. "portfolios/Xk3abc_1709910000.jpg"
            'is_verified' => 'PENDING',
        ]);

        if ($filePath) {
            \App\Models\PortfolioAttachment::create([
                'portfolio_id' => $portfolio->id,
                'user_id' => $request->user_id,
                'file_path' => $filePath,
                'file_type' => $attachmentFile->getClientOriginalExtension(),
            ]);
        }

        // Run the Node.js script to verify the project
        $absoluteImagePath = storage_path('app/public/' . $path);
        $jsScriptPath = base_path('checkProject.js');

        \Log::info("Starting verification for: " . $path);

        // Using Symfony Process to execute the node script
        // We use the absolute path /usr/bin/node to be safe across environments
        $process = new Process(['/usr/bin/node', $jsScriptPath, $absoluteImagePath]);
        $process->setTimeout(20); // 2 minutes for model loading/retries
        $process->run();

        $itemResult = "ERROR";
        if ($process->isSuccessful()) {
            $output = trim($process->getOutput());

            // Log the full output for debugging
            \Log::info("Node Check Project Output: \n" . $output);

            $lines = explode("\n", str_replace("\r", "", $output));
            $lastLine = trim(end($lines));

            if (in_array($lastLine, ['YES', 'NO', 'ERROR'])) {
                $itemResult = $lastLine;
            }
        }
        else {
            $errorOutput = $process->getErrorOutput();
            \Log::error("Node Check Project Failed (Exit Code: " . $process->getExitCode() . "): " . $errorOutput);
        }

        // Update the item's individual status
        $portfolio->is_verified = $itemResult;
        $portfolio->save();

        // Update the User's verified status based on ALL their portfolio items
        $user = User::find($request->user_id);
        if ($user) {
            $allPortfolios = Portfolio::where('user_id', $user->id)->get();
            
            $hasFake = $allPortfolios->contains('is_verified', 'NO');
            $allReal = $allPortfolios->every('is_verified', 'YES');

            // Save old status first, then compute and apply the new one once.
            $oldStatus = $user->verified;
            $newStatus = "PENDING";

            if ($hasFake) {
                $newStatus = "NO";
            } elseif ($allReal && $allPortfolios->count() > 0) {
                $newStatus = "YES";
            }

            if ($newStatus === "YES" && $user->typeUser === 'client') {
                $user->typeUser = 'freelancer';
            }

            $user->verified = $newStatus;
            $user->save();

            if ($newStatus === "YES") {
                \Log::info("Queuing verification email to: " . $user->email . " with a 2-minute delay.");
                Mail::to($user->email)->later(now()->addMinutes(2), new UserVerifiedMail($user));
                \Log::info("Verification email queued successfully to: " . $user->email);
            } elseif ($newStatus === "NO") {
                \Log::info("Sending no verification email to: " . $user->email);
                Mail::to($user->email)->later(now()->addMinutes(2), new  UserNotVerifiedMail($user));
                \Log::info("No verification email sent successfully to: " . $user->email);
            }
            
        }

        return response()->json([
            'message' => 'Portfolio item saved and verified',
            'portfolio' => $portfolio,
            'user_verification' => $user->verified,
            'image_url' => asset('storage/' . $path),
        ], 201);
    }

    public function index(Request $request)
    {
        $request->validate([
            'user_id' => 'required|integer|exists:users,id',
        ]);

        $items = Portfolio::where('user_id', $request->user_id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($item) {
            // Attach a ready-to-use image URL to each item
            $item->image_url = asset('storage/' . $item->image_path);
            return $item;
        });

        return response()->json([
            'message' => 'Portfolio items fetched successfully',
            'portfolios' => $items,
        ], 200);
    }
    public function show(Request $request, $id)
    {
        $portfolio = Portfolio::with(['user', 'attachments'])->findOrFail($id);
        
        $currentUserId = auth('sanctum')->id();

        // Increment views if viewer is NOT the owner
        if (!$currentUserId || $currentUserId != $portfolio->user_id) {
            $portfolio->increment('views_count');
        }

        $portfolio->image_url = asset('storage/' . $portfolio->image_path);
        
        foreach ($portfolio->attachments as $attachment) {
            $attachment->file_url = asset('storage/' . $attachment->file_path);
        }

        return response()->json([
            'message' => 'Portfolio item fetched successfully',
            'portfolio' => $portfolio,
            'is_liked' => $portfolio->isLikedByUser($currentUserId),
        ], 200);
    }

    public function toggleLike(Request $request, $id)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $portfolio = Portfolio::findOrFail($id);
        $like = \App\Models\PortfolioLike::where('user_id', $user->id)
            ->where('portfolio_id', $portfolio->id)
            ->first();

        if ($like) {
            $like->delete();
            $portfolio->decrement('likes_count');
            $liked = false;
        } else {
            \App\Models\PortfolioLike::create([
                'user_id' => $user->id,
                'portfolio_id' => $portfolio->id,
            ]);
            $portfolio->increment('likes_count');
            $liked = true;

            // Send notification to portfolio owner
            if ($user->id !== $portfolio->user_id) {
                \App\Models\Notification::create([
                    'user_id' => $portfolio->user_id,
                    'sender_id' => $user->id,
                    'type' => 'portfolio_like',
                    'notifiable_type' => Portfolio::class,
                    'notifiable_id' => $portfolio->id,
                    'data' => [
                        'message' => $user->name . ' liked your portfolio: ' . $portfolio->title,
                        'portfolio_id' => $portfolio->id,
                    ],
                ]);
            }
        }

        return response()->json([
            'message' => $liked ? 'Liked' : 'Unliked',
            'liked' => $liked,
            'likes_count' => $portfolio->likes_count,
        ], 200);
    }

    public function update(Request $request, $id)
    {
        $portfolio = Portfolio::findOrFail($id);

        // Security: Ensure only the owner can update
        if ($request->user_id && $portfolio->user_id != $request->user_id) {
             return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'image' => 'nullable|image|max:6120',
            'attachment' => 'nullable|file|max:10240',
            'project_date' => 'nullable|date',
            'skills' => 'nullable|string|max:500',
            'delete_attachment' => 'nullable|in:0,1',
        ]);

        if ($request->has('title')) $portfolio->title = $request->title;
        if ($request->has('description')) $portfolio->description = $request->description;
        if ($request->has('project_date')) $portfolio->project_date = $request->project_date;
        if ($request->has('skills')) $portfolio->skills = $request->skills;

        if ($request->hasFile('image')) {
            // Delete old image
            Storage::disk('public')->delete($portfolio->image_path);
            
            $extension = $request->file('image')->getClientOriginalExtension();
            $randomName = Str::random(20) . '_' . time() . '.' . $extension;
            $portfolio->image_path = $request->file('image')->storeAs('portfolios', $randomName, 'public');
            $portfolio->is_verified = 'PENDING'; // Re-verify if image changes
        }

        if ($request->hasFile('attachment')) {
            $attachmentFile = $request->file('attachment');
            $attachmentName = Str::random(20) . '_' . time() . '.' . $attachmentFile->getClientOriginalExtension();
            $filePath = $attachmentFile->storeAs('portfolios/files', $attachmentName, 'public');

            \App\Models\PortfolioAttachment::create([
                'portfolio_id' => $portfolio->id,
                'user_id' => $portfolio->user_id,
                'file_path' => $filePath,
                'file_type' => $attachmentFile->getClientOriginalExtension(),
            ]);
        }

        $portfolio->save();

        // Optional: Trigger AI verification again if image changed
        if ($request->hasFile('image')) {
             // ... logic to call checkProject.js if needed ...
             // For now we keep it simple as the user might just want to edit text
        }

        return response()->json([
            'message' => 'Portfolio updated successfully',
            'portfolio' => $portfolio->load('attachments'),
            'image_url' => asset('storage/' . $portfolio->image_path),
        ], 200);
    }

    public function deleteAttachment(Request $request, $id)
    {
        $attachment = \App\Models\PortfolioAttachment::findOrFail($id);
        
        // Security check
        if (auth('sanctum')->id() != $attachment->user_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        Storage::disk('public')->delete($attachment->file_path);
        $attachment->delete();

        return response()->json(['message' => 'Attachment deleted successfully'], 200);
    }
}
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\Project;

class MessageController extends Controller
{
    public function sendMessage(Request $request)
    {
        $request->validate([
            'project_id' => 'required|exists:projects,id',
            'freelancer_id' => 'required|exists:users,id',
            'message' => 'required|string',
        ]);

        $authId = auth()->id();
        $projectId = $request->project_id;
        $freelancerId = $request->freelancer_id;

        // Verify if user is part of this conversation potential
        $project = Project::findOrFail($projectId);
        
        // Allowed if: 
        // 1. User is the project owner
        // 2. User is the freelancer specified
        if ($project->user_id !== $authId && $freelancerId !== $authId) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Find or create conversation based on client-freelancer pair only
        // The unique constraint ensures one conversation per client-freelancer pair
        $conversation = Conversation::firstOrCreate([
            'client_id' => $project->user_id, // The project owner is always the client
            'freelancer_id' => $freelancerId,
        ], [
            'project_id' => $projectId,
            'type' => 'project_chat',
        ]);

        // Create message
        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $authId,
            'message' => $request->message,
        ]);

        // Send notification to the other participant
        $recipientId = ($authId === $project->user_id) ? $freelancerId : $project->user_id;

        \App\Models\Notification::create([
            'user_id' => $recipientId,
            'sender_id' => $authId,
            'type' => 'new_message',
            'notifiable_type' => Conversation::class,
            'notifiable_id' => $conversation->id,
            'data' => [
                'message' => 'New message: ' . substr($request->message, 0, 50) . '...',
                'project_id' => $projectId,
                'conversation_id' => $conversation->id,
            ],
        ]);

        return response()->json([
            'message' => 'Message sent successfully',
            'conversation_id' => $conversation->id,
            'data' => $message->load('sender')
        ]);
    }

    public function getConversations()
    {
        $userId = auth()->id();

        $conversations = Conversation::where('client_id', $userId)
            ->orWhere('freelancer_id', $userId)
            ->with(['project', 'client', 'freelancer', 'messages' => function($q) {
                $q->latest()->limit(1);
            }])
            ->get()
            ->sortByDesc(function($conversation) {
                return $conversation->messages->first()->created_at ?? $conversation->created_at;
            })
            ->values();

        return response()->json([
            'conversations' => $conversations
        ]);
    }

    public function getConversation($id)
    {
        $userId = auth()->id();
        $conversation = Conversation::where('id', $id)
            ->where(function($q) use ($userId) {
                $q->where('client_id', $userId)
                  ->orWhere('freelancer_id', $userId);
            })
            ->firstOrFail();

        $conversation->load(['project.applicants' => function($q) use ($conversation) {
            $q->where('users.id', $conversation->freelancer_id);
        }, 'client', 'freelancer', 'messages.sender']);

        // Attach the specific proposal to the conversation object for easier access in frontend
        $proposal = $conversation->project->applicants->first()?->pivot;
        $conversation->proposal = $proposal;

        // Mark all unread message notifications for this conversation as read
        \App\Models\Notification::where('user_id', $userId)
            ->where('type', 'new_message')
            ->where('notifiable_type', Conversation::class)
            ->where('notifiable_id', $conversation->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'conversation' => $conversation
        ]);
    }

    public function markConversationAsRead($id)
    {
        $userId = auth()->id();
        
        // Verify user has access to this conversation
        $conversation = Conversation::where('id', $id)
            ->where(function($q) use ($userId) {
                $q->where('client_id', $userId)
                  ->orWhere('freelancer_id', $userId);
            })
            ->firstOrFail();

        // Mark all unread message notifications for this conversation as read
        $updated = \App\Models\Notification::where('user_id', $userId)
            ->where('type', 'new_message')
            ->where('notifiable_type', Conversation::class)
            ->where('notifiable_id', $conversation->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'message' => 'Conversation marked as read',
            'updated_count' => $updated
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificationsController extends Controller
{
    /**
     * Fetch authenticated user's notifications with sender details and pagination.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $perPage = (int) $request->query('per_page', 15);
        $filter = $request->query('filter', 'all'); // all | unread | system | messages

        $query = $user->notifications()
            ->with('sender:id,name,last_name,name_user,profile')
            ->whereNotIn('type', ['message', 'new_message'])
            ->latest();

        if ($filter === 'unread') {
            $query->whereNull('read_at');
        }

        $unreadCount = $user->unreadNotifications()
            ->whereNotIn('type', ['message', 'new_message'])
            ->count();

        if ($request->boolean('all')) {
            $notifications = $query->get();
            return response()->json([
                'notifications' => $notifications,
                'unread_count' => $unreadCount,
                'total' => $notifications->count(),
            ]);
        }

        $paginated = $query->paginate(max(1, min($perPage, 100)));

        return response()->json([
            'notifications' => $paginated->items(),
            'unread_count' => $unreadCount,
            'pagination' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
                'has_more' => $paginated->hasMorePages(),
            ],
        ]);
    }

    /**
     * Mark a single notification as read.
     */
    public function markAsRead(Request $request, $id)
    {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->update(['read_at' => now()]);

        return response()->json([
            'message' => 'Notification marked as read',
            'notification' => $notification->load('sender:id,name,last_name,name_user,profile'),
        ]);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead(Request $request)
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return response()->json(['message' => 'Notifications marked as read']);
    }
}

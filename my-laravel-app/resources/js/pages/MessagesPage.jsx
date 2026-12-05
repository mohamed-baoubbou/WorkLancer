import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  MessageSquare, Search, Loader2, AlertCircle, 
  Mail, User, Clock, ChevronRight, Circle
} from "lucide-react";
import Header from "../components/header";
import { useAuth } from "../contexts/AuthContext";

export default function MessagesPage() {
  const navigate = useNavigate();
  const { user: currentUser, loading: authLoading } = useAuth();
  const token = localStorage.getItem("auth_token");

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [unreadConversations, setUnreadConversations] = useState(new Set());

  const fetchConversations = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("http://127.0.0.1:8000/api/conversations", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to load conversations");
      }

      const data = await response.json();
      setConversations(data.conversations || []);

      // Check which conversations have unread message notifications
      if (currentUser) {
        const unreadSet = new Set();
        
        // Get unread message notifications
        const unreadNotifications = currentUser.message_notifications?.filter(
          notif => !notif.read_at && notif.data?.conversation_id
        ) || [];

        // Add conversation IDs with unread notifications to the set
        unreadNotifications.forEach(notif => {
          if (notif.data?.conversation_id) {
            unreadSet.add(notif.data.conversation_id);
          }
        });

        setUnreadConversations(unreadSet);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
      setError(err.message || "Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, [token, navigate, currentUser]);

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchConversations();
    } else if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [authLoading, currentUser, fetchConversations, navigate]);

  const getOtherUser = (conversation) => {
    if (!currentUser) return null;
    return conversation.client_id === currentUser.id 
      ? conversation.freelancer 
      : conversation.client;
  };

  const getLastMessage = (conversation) => {
    const messages = conversation.messages || [];
    return messages.length > 0 ? messages[0] : null;
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "";
    
    const now = new Date();
    const past = new Date(dateString);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return "Just now";
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return past.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const truncateMessage = (message, maxLength = 60) => {
    if (!message || message.length <= maxLength) return message;
    return message.substring(0, maxLength) + "...";
  };

  const handleConversationClick = async (conversationId) => {
    // Mark conversation as read before navigating
    if (unreadConversations.has(conversationId)) {
      try {
        await fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/mark-as-read`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
          },
        });

        // Update local state to reflect read status
        setUnreadConversations(prev => {
          const newSet = new Set(prev);
          newSet.delete(conversationId);
          return newSet;
        });
      } catch (err) {
        console.error("Error marking conversation as read:", err);
      }
    }

    // Navigate to conversation
    navigate(`/messages/${conversationId}`);
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchTerm) return true;
    const otherUser = getOtherUser(conv);
    if (!otherUser) return false;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      otherUser.name?.toLowerCase().includes(searchLower) ||
      otherUser.name_user?.toLowerCase().includes(searchLower) ||
      otherUser.email?.toLowerCase().includes(searchLower)
    );
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa] font-sans">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <Loader2 className="w-10 h-10 text-gray-900 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />

      <main className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-6">
        
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
            <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900">Messages</span>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Messages</h1>
              <p className="text-sm text-gray-500 mt-1">
                {conversations.length === 0 
                  ? "No conversations yet" 
                  : `${conversations.length} conversation${conversations.length !== 1 ? 's' : ''}`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/5 focus:border-gray-300 transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading conversations...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-red-600 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <div>
              <p className="font-bold">Failed to load conversations</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-[2rem] p-20 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {searchTerm ? "No conversations found" : "No messages yet"}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              {searchTerm 
                ? "Try adjusting your search criteria"
                : "Start a conversation by sending a message to a freelancer from a project page"
              }
            </p>
            {!searchTerm && (
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-all shadow-lg shadow-gray-900/10"
              >
                <Loader2 className="w-4 h-4" />
                Browse Projects
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredConversations.map((conversation) => {
              const otherUser = getOtherUser(conversation);
              const lastMessage = getLastMessage(conversation);
              
              if (!otherUser) return null;

              const isUnread = unreadConversations.has(conversation.id);

              return (
                <div
                  key={conversation.id}
                  onClick={() => handleConversationClick(conversation.id)}
                  className="block bg-white border border-gray-100 rounded-2xl p-5 hover:border-gray-300 hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <img
                        src={otherUser.profile || "/profileUser.webP"}
                        alt={otherUser.name || "User"}
                        className="w-14 h-14 rounded-full object-cover ring-2 ring-gray-100"
                      />
                      {isUnread && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-bold text-gray-900 truncate ${isUnread ? 'text-gray-900' : 'text-gray-700'}`}>
                            {otherUser.name || otherUser.name_user || "Unknown User"}
                          </h3>
                          {otherUser.name_user && (
                            <p className="text-xs text-gray-400 font-medium">@{otherUser.name_user}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-gray-400 font-medium">
                            {formatTimeAgo(lastMessage?.created_at || conversation.updated_at)}
                          </span>
                          {isUnread && (
                            <Circle className="w-2 h-2 fill-blue-500 text-blue-500" />
                          )}
                        </div>
                      </div>

                      {/* Last Message Preview */}
                      {lastMessage ? (
                        <div className="flex items-center gap-2">
                          {lastMessage.sender_id === currentUser?.id && (
                            <span className="text-xs text-gray-400 font-medium">You:</span>
                          )}
                          <p className={`text-sm truncate ${isUnread ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                            {truncateMessage(lastMessage.message)}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400 italic">No messages yet</p>
                      )}

                      {/* Project Info */}
                      {conversation.project && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">{conversation.project.title}</span>
                        </div>
                      )}
                    </div>

                    {/* Arrow Icon */}
                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-900 transition-colors flex-shrink-0 mt-4" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

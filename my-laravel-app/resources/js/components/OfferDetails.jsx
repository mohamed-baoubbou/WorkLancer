import React from "react";
import { 
  User, 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  DollarSign,
  Calendar,
  FileText,
  Star
} from "lucide-react";

export default function OfferDetails({ conversation, otherUser, user }) {
  const proposal = conversation?.proposal;
  const project = conversation?.project;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" />
            Accepted
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-wider">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider">
            <AlertCircle className="w-3 h-3" />
            Pending
          </span>
        );
    }
  };

  const formatRelativeTime = (dateString) => {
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
    return past.toLocaleDateString();
  };

  return (
    <div className="flex-grow bg-white rounded-3xl border border-gray-100 shadow-sm py-6 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl mx-auto space-y-2">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-gray-50">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img 
                src={conversation?.freelancer?.profile || "/profileUser.webP"} 
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
                alt=""
              />
            </div>
            <div>
              <h2 className="text-lg font-black text-gray-900 leading-tight mb-1">
                {conversation?.freelancer?.name} {conversation?.freelancer?.last_name}
              </h2>
              
              {/* Job Title - Most Visible */}
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 ">
                {conversation?.freelancer?.specialization || "Professional Freelancer"}
              </p>

              <div className="flex items-center gap-3">
                {/* Rating - Dynamic */}
                {conversation?.freelancer?.received_ratings_count > 0 ? (
                  <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {Number(conversation?.freelancer?.average_rating).toFixed(1)} ({conversation?.freelancer?.received_ratings_count} reviews)
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-gray-400 italic">
                    Not rated yet
                  </span>
                )}

                <span className="w-1 h-1 bg-gray-200 rounded-full"></span>

                {/* Time Ago - Dynamic */}
                <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  Submitted {formatRelativeTime(proposal?.created_at)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {getStatusBadge(proposal?.status)}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Proposed Budget</span>
            <span className="text-lg font-black text-gray-900">${proposal?.price_offer || "0.00"}</span>
          </div>
          
          <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Delivery Time</span>
            <span className="text-lg font-black text-gray-900">{proposal?.duration_days || "0"} Days</span>
          </div>

          <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Portfolio Items</span>
            <span className="text-lg font-black text-gray-900">7 Works</span>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-gray-400" />
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Proposal Details</h3>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-gray-100 text-sm text-gray-600 leading-loose">
            {proposal?.cover_letter || "No description provided."}
          </div>
        </div>

        {/* Action Buttons (Only for Client) */}
        {user?.id === conversation?.client_id && proposal?.status === 'applied' && (
          <div className="flex gap-4 pt-6">
            <button className="flex-1 py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-xl shadow-gray-200">
              Accept Offer
            </button>
            <button className="flex-1 py-4 bg-white text-red-600 border border-red-100 rounded-2xl text-xs font-bold hover:bg-red-50 transition">
              Reject Offer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

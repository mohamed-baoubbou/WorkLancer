import React from "react";
import { Link } from "react-router-dom";
import { Bell, Check, Clock, ExternalLink, Loader2 } from "lucide-react";

/**
 * Derive notification title, type badge label/style, and target link from notification payload.
 */
export function getNotificationMeta(notif) {
  const type = notif?.type || "system";
  const data = notif?.data || {};

  const typeMap = {
    new_application: {
      title: data.title || "New Proposal Received",
      typeLabel: "Application",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      link: data.project_id ? `/projects/${data.project_id}` : null,
      actionLabel: "View Project",
    },
    application_rejected: {
      title: data.title || "Application Rejected",
      typeLabel: "Application",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      link: "/projects/my-offers",
      actionLabel: "View My Offers",
    },
    contract_accepted: {
      title: data.title || "Contract Accepted",
      typeLabel: "Contract",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      link: data.project_id ? `/projects/${data.project_id}` : "/messages",
      actionLabel: "View Project",
    },
    deliverables_submitted: {
      title: data.title || "Deliverables Submitted",
      typeLabel: "Contract",
      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      link: "/messages",
      actionLabel: "Review Deliverables",
    },
    payment_secured: {
      title: data.title || "Payment Secured in Escrow",
      typeLabel: "Payment",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      link: "/messages",
      actionLabel: "Open Messages",
    },
    payment_released: {
      title: data.title || "Payment Released",
      typeLabel: "Payment",
      badgeClass: "bg-green-50 text-green-700 border-green-200",
      link: "/",
      actionLabel: "View Wallet",
    },
    payment_failed: {
      title: data.title || "Payment Failed",
      typeLabel: "Payment",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      link: "/messages",
      actionLabel: "Check Contract",
    },
    project_approved: {
      title: data.title || "Project Approved",
      typeLabel: "Project",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      link: data.project_id ? `/projects/${data.project_id}` : "/projects/mine",
      actionLabel: "View Project",
    },
    project_rejected: {
      title: data.title || "Project Rejected",
      typeLabel: "Project",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      link: data.project_id ? `/projects/${data.project_id}` : "/projects/mine",
      actionLabel: "View Project",
    },
    portfolio_like: {
      title: data.title || "Portfolio Liked",
      typeLabel: "Portfolio",
      badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
      link: data.portfolio_id ? `/portfolio/${data.portfolio_id}` : null,
      actionLabel: "View Portfolio",
    },
    new_message: {
      title: data.title || "New Message",
      typeLabel: "Message",
      badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
      link: data.conversation_id ? `/messages/${data.conversation_id}` : "/messages",
      actionLabel: "Open Conversation",
    },
  };

  if (typeMap[type]) {
    return typeMap[type];
  }

  const formattedType = type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: data.title || formattedType || "Notification",
    typeLabel: formattedType || "System",
    badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
    link: data.project_id ? `/projects/${data.project_id}` : null,
    actionLabel: data.project_id ? "View Details" : null,
  };
}

export function formatNotificationDateTime(dateString) {
  if (!dateString) return { full: "", relative: "" };
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  let relative = "Just now";
  if (diffInSeconds >= 60) {
    const mins = Math.floor(diffInSeconds / 60);
    if (mins < 60) relative = `${mins}m ago`;
    else {
      const hours = Math.floor(mins / 60);
      if (hours < 24) relative = `${hours}h ago`;
      else {
        const days = Math.floor(hours / 24);
        relative = days === 1 ? "Yesterday" : days < 7 ? `${days}d ago` : date.toLocaleDateString();
      }
    }
  }

  const full = date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return { full, relative };
}

export default function NotificationList({
  notifications = [],
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  onMarkAsRead,
  onNavigate,
  emptyMessage = "No notifications found",
  maxHeightClass = "max-h-[460px]",
}) {
  if (loading) {
    return (
      <div className="py-14 flex flex-col items-center justify-center text-gray-400">
        <Loader2 className="w-7 h-7 animate-spin text-gray-700 mb-2" />
        <p className="text-xs font-medium text-gray-500">Loading notifications...</p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="p-10 text-center">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Bell className="w-5 h-5 text-gray-400" />
        </div>
        <p className="text-sm text-gray-600 font-semibold">{emptyMessage}</p>
        <p className="text-xs text-gray-400 mt-1">You&apos;re all caught up.</p>
      </div>
    );
  }

  return (
    <div className={`${maxHeightClass} overflow-y-auto divide-y divide-gray-100`}>
      {notifications.map((notif) => {
        const meta = getNotificationMeta(notif);
        const sender = notif.sender;
        const senderFullName = sender
          ? `${sender.name || ""} ${sender.last_name || ""}`.trim() || sender.name_user || "User"
          : "WorkLancer System";
        const avatarSrc = sender?.profile || "/profileUser.webP";
        const { full: fullDateTime, relative } = formatNotificationDateTime(notif.created_at);
        const isUnread = !notif.read_at;

        return (
          <div
            key={notif.id}
            className={`p-4 transition-colors ${
              isUnread ? "bg-blue-50/40 hover:bg-blue-50/70" : "bg-white hover:bg-gray-50/80"
            }`}
          >
            <div className="flex items-start gap-3.5">
              {/* Sender Avatar */}
              <div className="relative shrink-0">
                <img
                  src={avatarSrc}
                  alt={senderFullName}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/profileUser.webP";
                  }}
                  className="w-11 h-11 rounded-full object-cover border border-gray-200 bg-gray-100"
                />
                {isUnread && (
                  <span
                    title="Unread"
                    className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white"
                  />
                )}
              </div>

              {/* Notification Content */}
              <div className="flex-1 min-w-0">
                {/* Top row: Sender Name + Type Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-gray-900 truncate">
                      {senderFullName}
                    </span>
                    {sender?.name_user && (
                      <span className="text-[11px] text-gray-400 truncate">
                        @{sender.name_user}
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border shrink-0 ${meta.badgeClass}`}
                  >
                    {meta.typeLabel}
                  </span>
                </div>

                {/* Title */}
                <p
                  className={`text-xs mt-1 ${
                    isUnread ? "font-bold text-gray-900" : "font-semibold text-gray-700"
                  }`}
                >
                  {meta.title}
                </p>

                {/* Message */}
                {notif.data?.message && (
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed break-words">
                    {notif.data.message}
                  </p>
                )}

                {/* Extra details */}
                {(notif.data?.offer_amount || notif.data?.amount) && (
                  <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-gray-100 text-[11px] font-bold text-gray-800">
                    {notif.data?.offer_amount && (
                      <span>Offer Amount: ${notif.data.offer_amount}</span>
                    )}
                    {notif.data?.amount && (
                      <span>Amount: ${notif.data.amount}</span>
                    )}
                  </div>
                )}

                {/* Footer: Date/Time + Actions */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span title={fullDateTime}>{fullDateTime}</span>
                    <span className="text-gray-300">•</span>
                    <span>{relative}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {isUnread && onMarkAsRead && (
                      <button
                        type="button"
                        onClick={() => onMarkAsRead(notif)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 transition"
                      >
                        <Check className="w-3 h-3" />
                        Mark read
                      </button>
                    )}

                    {meta.link && (
                      <Link
                        to={meta.link}
                        onClick={() => {
                          if (isUnread && onMarkAsRead) onMarkAsRead(notif);
                          if (onNavigate) onNavigate(notif);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline transition"
                      >
                        {meta.actionLabel || "View"}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Load More / Pagination */}
      {hasMore && onLoadMore && (
        <div className="p-3 bg-gray-50 text-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition disabled:opacity-60"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading more...
              </>
            ) : (
              "Load more notifications"
            )}
          </button>
        </div>
      )}
    </div>
  );
}

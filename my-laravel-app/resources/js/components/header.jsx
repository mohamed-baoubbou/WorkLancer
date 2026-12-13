import { Bell, Mail, MessageCircle, MessageCircleCheck, MessageCircleCode, User, User2 } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { socket } from "../socket";
import { LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import NotificationList from "./NotificationList";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: userLoading, logout: authLogout } = useAuth();
  const token = localStorage.getItem("auth_token");

  const [systemNotifs, setSystemNotifs] = useState([]);
  const [messageNotifs, setMessageNotifs] = useState([]);
  const [allNotifs, setAllNotifs] = useState([]);
  const [notifFilter, setNotifFilter] = useState("all");
  const [notifPage, setNotifPage] = useState(1);
  const [notifHasMore, setNotifHasMore] = useState(false);
  const [notifTotal, setNotifTotal] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifLoadingMore, setNotifLoadingMore] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [conversations, setConversations] = useState([]);

  const notifRef = useRef(null);
  const msgRef = useRef(null);

  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Sdd l card ila klikiti barra mnha
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatRelativeTime = (dateString) => {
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

  const markAsRead = async (id, isMessage = false) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/notifications/${id}/read`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (res.ok) {
        const readAt = new Date().toISOString();
        setAllNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: readAt } : n));
        if (isMessage) {
          setMessageNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: readAt } : n));
        } else {
          setSystemNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: readAt } : n));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllNotifications = useCallback(async (page = 1, filter = notifFilter, append = false) => {
    if (!token) return;
    if (append) {
      setNotifLoadingMore(true);
    } else {
      setNotifLoading(true);
    }

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/notifications?per_page=15&page=${page}&filter=${filter}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        const items = data.notifications || [];
        setAllNotifs(prev => (append ? [...prev, ...items] : items));
        setNotifPage(data.pagination?.current_page || page);
        setNotifHasMore(Boolean(data.pagination?.has_more));
        setNotifTotal(data.pagination?.total ?? items.length);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setNotifLoading(false);
      setNotifLoadingMore(false);
    }
  }, [token, notifFilter]);

  useEffect(() => {
    if (notifOpen && token) {
      fetchAllNotifications(1, notifFilter, false);
    }
  }, [notifOpen, notifFilter, token, fetchAllNotifications]);

  useEffect(() => {
    if (user?.id) {
      // Join private notification room
      socket.emit("join_user_room", user.id);

      // Listen for real-time notifications
      socket.on("new_notification", (notif) => {
        if (notif.type === "new_message" || notif.type === "message") {
          setMessageNotifs(prev => [notif, ...prev]);
        } else {
          setSystemNotifs(prev => [notif, ...prev]);
          setAllNotifs(prev => [notif, ...prev]);
          setNotifTotal(prev => prev + 1);
        }
      });
    }

    return () => {
      socket.off("new_notification");
    };
  }, [user?.id]);

  // Fetch notifications when user is loaded; clear on logout
  useEffect(() => {
    if (!user || !token) {
      setSystemNotifs([]);
      setMessageNotifs([]);
      setAllNotifs([]);
      setNotifTotal(0);
      setConversations([]);
      return;
    }

    // Fetch notifications from the user object if available
    if (user.system_notifications) {
      setSystemNotifs(user.system_notifications);
    }
    if (user.message_notifications) {
      setMessageNotifs(user.message_notifications);
    }

    // Fetch conversations
    fetch("http://127.0.0.1:8000/api/conversations", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then(res => res.json())
      .then(data => setConversations(data.conversations || []))
      .catch(err => console.error(err));
  }, [user?.id, token]);

  // close dropdown if click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (msgRef.current && !msgRef.current.contains(event.target)) {
        setMsgOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadSystemCount = systemNotifs.filter(n => !n.read_at).length;
  const unreadMessageCount = messageNotifs.filter(n => !n.read_at).length;

  const handleLogout = async () => {
    try {
      // Call the logout API to revoke the token on the server
      await fetch("http://127.0.0.1:8000/api/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // Clear the token from localStorage and auth context
      authLogout();

      // Disconnect socket if connected
      if (socket.connected) {
        socket.disconnect();
      }

      // Redirect to login page
      navigate("/login");
    }
  };

  return (
    <header className="h-20 w-full bg-gray-900 text-white shadow-md font-sans relative">
      <div className="max-w-[104rem] mx-auto h-full flex items-center justify-between px-6">

        {/* Logo + Links */}
        <div className="flex items-center gap-24">
          <Link to={"/"}>
            <h1 className="text-[22px] font-bold tracking-wide">
              Work<span className="text-gray-500">Lancer</span>
            </h1>
          </Link>

          <div className="flex items-center gap-9 text-[13px] text-gray-300">
            {!userLoading && user ? (
              <>
                <Link to={"/project/create"}>Add Project</Link>

                {(user.typeUser?.toLowerCase() === "admin" || user.typeUser?.toLowerCase() === "client") && (
                  <>
                    <Link to={"/projects/mine"}>My Projects</Link>
                    <Link to={"/freelancers"}>Search Freelancers</Link>
                  </>
                )}

                <Link to={"/projects"}>Browse Projects</Link>

                {user.typeUser?.toLowerCase() === "freelancer" && (
                  <>
                    <Link to={"/projects/my-offers"}>My Offers</Link>
                    <Link to={`/u/${user.name_user}/portfolio`}>My Works</Link>
                  </>
                )}

                {user.typeUser?.toLowerCase() === "admin" && (
                  <>
                    <Link to={"/admin/projects-under-review"} className="text-amber-400 font-bold">
                      Review Projects
                    </Link>
                    <Link to={"/admin/users"} className="text-emerald-400 font-bold">
                      User Verifications
                    </Link>
                  </>
                )}
              </>
            ) : !userLoading ? (
              <Link to={"/projects"}>Browse Projects</Link>
            ) : null}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4 relative">
          <button className="p-2 rounded-full hover:bg-white/10 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"> <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /> </svg> </button>

          {/* Messages (Mail Dropdown) */}
          <div className="relative" ref={msgRef}>
            <button
              onClick={() => setMsgOpen(!msgOpen)}
              className="p-2 hover:bg-white/10 rounded-full relative"
            >
              <Mail className="w-[19px]" />
              {unreadMessageCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border border-gray-900">
                  {unreadMessageCount}
                </span>
              )}
            </button>

            {msgOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white text-black rounded-lg shadow-xl z-50 overflow-hidden border border-gray-100">
                <div className="p-3 border-b flex items-center justify-between">
                  <span className="font-semibold text-sm">Message Notifications</span>
                  <Link to="/messages" className="text-[10px] text-blue-600 hover:underline font-bold uppercase tracking-wider">
                    Go to Messages
                  </Link>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {messageNotifs.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Mail className="w-5 h-5 text-gray-300" />
                      </div>
                      <p className="text-sm text-gray-500 font-medium">No message alerts</p>
                    </div>
                  ) : (
                    messageNotifs.map((notif) => (
                      <Link
                        key={notif.id}
                        to={`/messages/${notif.data.conversation_id}`}
                        onClick={() => {
                          setMsgOpen(false);
                          markAsRead(notif.id, true);
                        }}
                        className={`p-4 border-b hover:bg-gray-50 transition cursor-pointer block ${!notif.read_at ? 'bg-gray-100 shadow-inner' : 'bg-white'}`}
                      >
                        <div className="flex gap-3">
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!notif.read_at ? 'bg-red-500' : 'bg-transparent'}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read_at ? 'font-black' : 'font-medium text-gray-600'}`}>
                              {notif.data?.message}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1 font-bold uppercase tracking-tighter">
                              {formatRelativeTime(notif.created_at)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notifications (Bell Dropdown) */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen(!notifOpen)}
              className="p-2 hover:bg-white/10 rounded-full relative"
            >
              <Bell className="w-[18px] h-[18px] text-gray-300" />

              {unreadSystemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border border-gray-900">
                  {unreadSystemCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            {notifOpen && (
              <div className="absolute right-0 mt-3 w-[420px] max-w-[92vw] bg-white text-black rounded-2xl shadow-2xl z-50 overflow-hidden border border-gray-200">
                <div className="px-4 py-3.5 border-b border-gray-100 bg-gray-50/70">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">Notifications</span>
                      {notifTotal > 0 && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-gray-200 text-gray-700 rounded-full">
                          {notifTotal}
                        </span>
                      )}
                    </div>
                    {unreadSystemCount > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await fetch("http://127.0.0.1:8000/api/notifications/mark-as-read", {
                              method: "POST",
                              headers: {
                                Authorization: `Bearer ${token}`,
                                Accept: "application/json",
                              },
                            });
                            if (res.ok) {
                              const now = new Date().toISOString();
                              setSystemNotifs(prev => prev.map(n => ({ ...n, read_at: n.read_at || now })));
                              setAllNotifs(prev => prev.map(n => ({ ...n, read_at: n.read_at || now })));
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="text-[11px] text-blue-600 hover:underline font-bold"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {/* Filter Tabs */}
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      type="button"
                      onClick={() => setNotifFilter("all")}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${notifFilter === "all"
                        ? "bg-gray-900 text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                        }`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter("unread")}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${notifFilter === "unread"
                        ? "bg-gray-900 text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                        }`}
                    >
                      Unread
                    </button>
                  </div>
                </div>

                <NotificationList
                  notifications={allNotifs}
                  loading={notifLoading}
                  loadingMore={notifLoadingMore}
                  hasMore={notifHasMore}
                  onLoadMore={() => fetchAllNotifications(notifPage + 1, notifFilter, true)}
                  onMarkAsRead={(notif) => markAsRead(notif.id, notif.type === "new_message")}
                  onNavigate={() => setNotifOpen(false)}
                  emptyMessage={notifFilter === "unread" ? "No unread notifications" : "No notifications yet"}
                />
              </div>
            )}
          </div>

          {/* Avatar */}
          {!userLoading && user && (
            <div ref={menuRef} className="relative bg-gray-900 text-white shadow-md font-sans">
              <img
                src={user?.profile || "/profileUser.webP"}
                alt="avatar"
                onClick={() => setOpen(!open)}
                className="w-9 h-9 rounded-full object-cover cursor-pointer"
              />

              {open && (
                <div className="absolute right-0 mt-2 w-44 rounded-lg bg-gray-900 shadow-lg  z-50 py-2">
                  <Link
                    to={`/u/${user?.name_user?.toLowerCase()}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-gray-800"
                  >
                    <User2 size={16} />
                    {user?.name_user?.toLowerCase()}
                  </Link>

                  <button
                    onClick={() => {
                      setOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-gray-800"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {userLoading && (
            <div className="w-9 h-9 rounded-full bg-gray-700 animate-pulse"></div>
          )}
        </div>
      </div>
    </header>
  );
}
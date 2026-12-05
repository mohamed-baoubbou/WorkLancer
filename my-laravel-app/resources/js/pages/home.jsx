import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/header";
import { socket } from "../socket";
import { 
  Wallet, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText, 
  User, 
  Settings, 
  ChevronRight,
  Plus,
  AlertCircle,
  MessageSquare,
  Briefcase
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = useCallback(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("http://127.0.0.1:8000/api/dashboard/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch dashboard data");
        return res.json();
      })
      .then((json) => {
        setData(json);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  // Synchronize dashboard automatically on window focus, custom refresh events, or real-time notifications
  useEffect(() => {
    if (!token) return;

    const handleRefresh = () => fetchDashboardStats();
    const handleNotification = (notif) => {
      if (
        notif?.type === "delivery_accepted" ||
        notif?.type === "project_completed" ||
        notif?.type === "contract_accepted" ||
        notif?.type === "payment_released"
      ) {
        fetchDashboardStats();
      }
    };

    window.addEventListener("focus", handleRefresh);
    window.addEventListener("dashboard:refresh", handleRefresh);
    socket.on("new_notification", handleNotification);

    return () => {
      window.removeEventListener("focus", handleRefresh);
      window.removeEventListener("dashboard:refresh", handleRefresh);
      socket.off("new_notification", handleNotification);
    };
  }, [token, fetchDashboardStats]);

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-grow flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-10 shadow-2xl shadow-gray-200 text-center border border-gray-100">
            <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <User className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Welcome to WorkLancer</h1>
            <p className="text-gray-500 font-medium mb-10 leading-relaxed">
              Connect with top talent or find your next dream project today.
            </p>
            <div className="flex flex-col gap-4">
              <Link 
                to="/login" 
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all duration-200 shadow-xl shadow-gray-200 active:scale-[0.98]"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="w-full py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl font-bold hover:bg-gray-50 transition-all duration-200 active:scale-[0.98]"
              >
                Create Account
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const { user, stats, wallet } = data || {};

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />

      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1500px] mx-auto">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <nav className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">
                <Link to="/" className="hover:text-gray-900 transition">Main</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-gray-900">Dashboard</span>
              </nav>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">
                Dashboard
              </h1>
            </div>
            
            {user?.typeUser === 'client' && (
              <Link 
                to="/project/create"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl text-sm font-bold hover:bg-black transition-all duration-200 shadow-xl shadow-gray-200 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Post New Project</span>
              </Link>
            )}
          </div>

          {/* Top Grid: Balance & Profile */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            
            {/* Wallet Section - Ordered 2nd on Desktop */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:order-2">
              
              {/* Total Balance */}
              <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-500">
                  <Wallet className="w-24 h-24 text-gray-900" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                  Total Balance
                </p>
                <h2 className="text-5xl font-black text-gray-900 mb-6 tracking-tighter">
                  ${parseFloat(wallet?.total_balance).toFixed(2)}
                </h2>
                <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pending</p>
                    <p className="text-sm font-bold text-gray-700">${parseFloat(wallet?.pending_balance).toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 text-right">Withdrawable</p>
                    <p className="text-sm font-bold text-green-600">${parseFloat(wallet?.withdrawable_balance).toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Available Balance */}
              <div className="bg-gray-900 rounded-[2rem] p-8 shadow-2xl shadow-gray-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <TrendingUp className="w-24 h-24 text-white" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  Available Balance
                </p>
                <h2 className="text-5xl font-black text-white mb-6 tracking-tighter">
                  ${parseFloat(wallet?.available_balance).toFixed(2)}
                </h2>
                <button className="w-full py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-sm font-bold transition-all duration-200 border border-white/5 backdrop-blur-sm">
                  Withdraw Funds
                </button>
              </div>

            </div>

            {/* Profile Section - Ordered 1st on Desktop */}
            <div className="lg:col-span-4 lg:order-1">
              <div className="bg-white rounded-[2rem] p-8 border border-gray-100  flex flex-col items-center text-center h-full group hover:shadow-md transition-all duration-300">
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-[1.5rem] overflow-hidden border-4 border-white  group-hover:scale-105 transition-transform duration-500">
                    <img 
                      src={user?.profile || "/profileUser.webP" } 
                      alt="Avatar" 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-white" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-1">{user?.name} {user?.last_name}</h3>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-8">@{user?.name_user}</p>
                
                <Link 
                  to="/account/profile" 
                  className="mt-auto w-full py-4 bg-gray-50 text-gray-700 rounded-2xl text-xs font-bold hover:bg-gray-100 transition-all duration-200 flex items-center justify-center gap-2 border border-gray-100 shadow-sm"
                >
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </Link>
              </div>
            </div>

          </div>

          {/* Middle Grid: Stats & Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-12  gap-8">
            
            {/* Main Content Column - Ordered 2nd on Desktop */}
            <div className="lg:col-span-8 space-y-8 lg:order-2">
              {user?.typeUser === 'client' ? (
                <div className="bg-white rounded-[2rem] p-10 border border-gray-100 shadow-sm h-full">
                  <div className="flex items-center justify-between mb-10">
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Project Overview</h3>
                    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-100">
                       <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total:</span>
                       <span className="text-sm font-black text-gray-900">{stats?.total}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                    <StatProgressBar label="Drafts" count={stats?.draft} total={stats?.total} color="bg-gray-300" icon={<FileText className="w-4 h-4 text-gray-400" />} />
                    <StatProgressBar label="Open Projects" count={stats?.open} total={stats?.total} color="bg-blue-500" icon={<Clock className="w-4 h-4 text-blue-500" />} />
                    <StatProgressBar label="Under Review" count={stats?.submitted} total={stats?.total} color="bg-amber-400" icon={<AlertCircle className="w-4 h-4 text-amber-500" />} />
                    <StatProgressBar label="Completed" count={stats?.completed ?? 0} total={stats?.total} color="bg-green-500" icon={<CheckCircle className="w-4 h-4 text-green-500" />} />
                    <StatProgressBar label="Cancelled" count={stats?.cancelled} total={stats?.total} color="bg-red-400" icon={<XCircle className="w-4 h-4 text-red-500" />} />
                    <StatProgressBar label="Rejected" count={stats?.rejected} total={stats?.total} color="bg-red-600" icon={<XCircle className="w-4 h-4 text-red-700" />} />
                  </div>
                </div>
              ) : (
                <>
                  {/* Freelancer Stats Bar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm group hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
                          <Plus className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Available</span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-500 mb-1">Extra Services</h4>
                      <div className="flex items-end gap-2">
                        <p className="text-4xl font-black text-gray-900 leading-none">20</p>
                        <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-widest">credits</p>
                      </div>
                      <div className="w-full h-1.5 bg-gray-50 rounded-full mt-6 overflow-hidden">
                        <div className="w-full h-full bg-amber-400 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.2)]" />
                      </div>
                    </div>

                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm group hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                          <FileText className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Monthly Limit</span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-500 mb-1">Plan Features</h4>
                      <div className="flex items-end gap-1">
                        <p className="text-4xl font-black text-gray-900 leading-none">{stats?.monthly_submitted}</p>
                        <p className="text-2xl font-black text-gray-300 leading-none">/</p>
                        <p className="text-2xl font-black text-gray-300 leading-none">10</p>
                        <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-widest ml-2">offers</p>
                      </div>
                      <div className="w-full h-1.5 bg-gray-50 rounded-full mt-6 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(99,102,241,0.2)]" 
                          style={{ width: `${Math.min((stats?.monthly_submitted / 10) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Freelancer Application Breakdown */}
                  <div className="bg-white rounded-[2rem] p-10 border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-10">
                      <h3 className="text-2xl font-black text-gray-900 tracking-tight">Application Status</h3>
                      <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-100">
                         <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total:</span>
                         <span className="text-sm font-black text-gray-900">{stats?.total_apps}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                      <StatProgressBar label="Waiting for Response" count={stats?.waiting} total={stats?.total_apps} color="bg-blue-500" icon={<Clock className="w-4 h-4 text-blue-500" />} />
                      <StatProgressBar label="In Progress" count={stats?.in_progress} total={stats?.total_apps} color="bg-green-500" icon={<CheckCircle className="w-4 h-4 text-green-500" />} />
                      <StatProgressBar label="Completed Projects" count={stats?.completed} total={stats?.total_apps} color="bg-indigo-500" icon={<CheckCircle className="w-4 h-4 text-indigo-500" />} />
                      <StatProgressBar label="Rejected / Closed" count={stats?.rejected} total={stats?.total_apps} color="bg-red-500" icon={<XCircle className="w-4 h-4 text-red-500" />} />
                    </div>
                  </div>

                  {/* Portfolio & Messages (Moved to Main Content) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Portfolio Card */}
                      <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm group hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[220px]">

                        {/* TOP */}
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-gray-500">
                            Portfolio Items
                          </h4>

                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            Public
                          </span>
                        </div>

                        {/* MIDDLE */}
                        <div className="flex flex-col items-center justify-center flex-1 my-6">
                          <p className="text-4xl font-black text-gray-900">
                            {stats?.portfolio_count}
                          </p>
                          <span className="text-xs text-gray-400 font-medium mt-2">
                            Total Items
                          </span>
                        </div>

                        {/* BOTTOM */}
                        <Link
                          to="/portfolio/create"
                          className="flex items-center justify-center gap-2 w-full py-4 bg-gray-50 text-gray-900 rounded-2xl text-xs font-bold hover:bg-gray-900 hover:text-white transition-all duration-300 border border-gray-100"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Portfolio</span>
                        </Link>

                      </div>

                    {/* Messages Card */}
                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm group hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Messages Stats</h3>
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
                          <MessageSquare className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between py-2 border-b border-gray-50">
                          <span className="text-xs font-bold text-gray-500">New Messages</span>
                          <span className="text-sm font-black text-gray-900">0</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-gray-50">
                          <span className="text-xs font-bold text-gray-500">Incoming</span>
                          <span className="text-sm font-black text-gray-900">0</span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <span className="text-xs font-bold text-gray-500">Outgoing</span>
                          <span className="text-sm font-black text-gray-900">0</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sidebar Column - Ordered 1st on Desktop */}
            <div className="lg:col-span-4 space-y-8 lg:order-1">
              {/* Account Progress Sidebar */}
              <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm h-fit">
                <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-8">Account Progress</h3>
                <div className="space-y-6">
                  <CompletionStep label="Verify Identity" done={user?.verified === 'YES'} link={user?.typeUser === 'freelancer' ? "/register/portfolio" : null} />
                  <CompletionStep label="Complete Profile" done={!!user?.bio} link="/account/profile" />
                  <CompletionStep 
                    label={user?.typeUser === 'client' ? "Post First Project" : "Add Portfolio Work"} 
                    done={user?.typeUser === 'client' ? stats?.total > 0 : stats?.portfolio_count > 0} 
                    link={user?.typeUser === 'client' ? "/project/create" : "/portfolio/create"}
                  />
                  <CompletionStep label="Add Specialization" done={!!user?.specialization} link="/register/tell-us-about" />
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

function StatProgressBar({ label, count, total, color, icon }) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  
  return (
    <div className="group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all duration-300">
            {icon}
          </div>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-black text-gray-900">{count}</span>
          <span className="text-[10px] font-bold text-gray-400 ml-1">({percentage}%)</span>
        </div>
      </div>
      <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden border border-gray-100/50">
        <div 
          className={`h-full ${color} rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.05)]`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function CompletionStep({ label, done, link }) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-4">
        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-300 ${done ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-gray-50 border border-gray-100 text-gray-300'}`}>
          <CheckCircle className="w-4 h-4" />
        </div>
        <span className={`text-sm font-bold tracking-tight ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
          {label}
        </span>
      </div>
      {!done && link && (
        <Link 
          to={link} 
          className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-900 hover:text-white transition-all duration-300 shadow-sm"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
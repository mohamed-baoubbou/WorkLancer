import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  User as UserIcon,
  Mail,
  Calendar,
  Search,
  Loader2,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Briefcase,
} from "lucide-react";
import { Link } from "react-router-dom";
import Header from "../components/header";

export default function AdminUserVerifications() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, verified: 0, rejected: 0, all: 0 });
  const [statusFilter, setStatusFilter] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem("auth_token");
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search: searchTerm.trim(),
      });
      const response = await fetch(`http://127.0.0.1:8000/api/admin/users?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch users");
      setUsers(data.users || []);
      setCounts(data.counts || { pending: 0, verified: 0, rejected: 0, all: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAction = async (userId, action) => {
    setActionLoading(userId);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/users/${userId}/${action}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Failed to ${action} user`);

      await fetchUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (verified) => {
    const val = String(verified || "PENDING").toUpperCase();
    if (val === "YES" || val === "VERIFIED" || val === "1") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle className="w-3.5 h-3.5" />
          Verified
        </span>
      );
    }
    if (val === "NO") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
          <XCircle className="w-3.5 h-3.5" />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5" />
        Pending
      </span>
    );
  };

  const tabs = [
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "verified", label: "Verified", count: counts.verified },
    { id: "rejected", label: "Rejected", count: counts.rejected },
    { id: "all", label: "All Users", count: counts.all },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />

      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-gray-900" />
              Account <span className="text-gray-500">Verifications</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review registered users and approve or reject their accounts.
            </p>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 transition w-full md:w-80"
            />
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${statusFilter === tab.id
                  ? "bg-gray-900 text-white shadow-sm"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-gray-100 text-gray-600"
                  }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading users...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-center gap-4 text-red-700">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-20 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <UserIcon className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500 max-w-xs mx-auto text-sm">
              There are currently no accounts matching this filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {users.map((u) => {
              const isVerified = ["YES", "VERIFIED", "1"].includes(String(u.verified || "").toUpperCase());
              const isRejected = String(u.verified || "").toUpperCase() === "NO";

              return (
                <Link
                  to={`/u/${u.name_user}`}
                  className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <img
                      src={u.profile || "/profileUser.webP"}
                      alt={u.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/profileUser.webP";
                      }}
                      className="w-14 h-14 rounded-full object-cover border border-gray-200 shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-bold text-gray-900">
                          {u.name} {u.last_name}
                        </h3>
                        {u.name_user && (
                          <span className="text-xs font-medium text-gray-400">
                            @{u.name_user}
                          </span>
                        )}
                        {getStatusBadge(u.verified)}
                        {u.typeUser && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200">
                            {u.typeUser}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          {u.email}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          Registered {new Date(u.created_at).toLocaleDateString()}
                        </span>
                        {u.country && (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            {u.country}
                          </span>
                        )}
                        {(u.jobTitle || u.specialization) && (
                          <span className="flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                            {u.jobTitle || u.specialization}
                          </span>
                        )}
                      </div>

                      {u.bio && (
                        <p className="mt-2.5 text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {u.bio}
                        </p>
                      )}

                      {/* Skills */}
                      {(() => {
                        let parsedSkills = [];
                        try {
                          parsedSkills = typeof u.skills === "string" ? JSON.parse(u.skills) : (u.skills || []);
                        } catch { parsedSkills = []; }
                        if (!Array.isArray(parsedSkills) || parsedSkills.length === 0) return null;
                        return (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {parsedSkills.map((sk, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-semibold rounded-md border border-gray-200">
                                {typeof sk === "string" ? sk : sk?.name}
                              </span>
                            ))}
                          </div>
                        );
                      })()}

                      {/* Freelancer Admission Test & Portfolio */}
                      {u.typeUser === "freelancer" && (
                        <div className="mt-3 space-y-2.5">
                          {u.admission_total != null && (
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800">
                              <span>Admission Test:</span>
                              <span>{u.admission_score}/{u.admission_total}</span>
                              <span className={u.admission_passed ? "text-emerald-700" : "text-red-700"}>
                                ({u.admission_passed ? "Passed" : "Not Passed"})
                              </span>
                            </div>
                          )}

                          {Array.isArray(u.portfolios) && u.portfolios.length > 0 && (
                            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                                Submitted Portfolio ({u.portfolios.length})
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {u.portfolios.map((p) => (
                                  <div key={p.id} className="flex items-start gap-2.5 bg-white p-2 rounded-lg border border-gray-100">
                                    {p.image_path && (
                                      <img
                                        src={`http://127.0.0.1:8000/storage/${p.image_path}`}
                                        alt={p.title}
                                        className="w-12 h-12 rounded-md object-cover shrink-0 border border-gray-200"
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-gray-900 truncate">{p.title}</p>
                                      <p className="text-[11px] text-gray-500 line-clamp-2">{p.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Client Tell Us About */}
                      {u.typeUser === "client" && u.tell_us_about && (
                        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800">
                          <span>How they found WorkLancer:</span>
                          <span className="capitalize">{u.tell_us_about}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    {!isVerified && (
                      <button
                        type="button"
                        disabled={actionLoading === u.id}
                        onClick={() => handleAction(u.id, "approve")}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                      >
                        {actionLoading === u.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" />
                        )}
                        Approve
                      </button>
                    )}
                    {!isRejected && (
                      <button
                        type="button"
                        disabled={actionLoading === u.id}
                        onClick={() => handleAction(u.id, "reject")}
                        className="px-4 py-2.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

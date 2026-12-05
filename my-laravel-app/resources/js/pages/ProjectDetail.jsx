import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Clock, User, Calendar, Briefcase, AlertCircle,
  Loader2, ChevronRight, Tag, Globe, Mail,
  Shield, CheckCircle, MessageSquare, Send,
  ArrowRight, MapPin, DollarSign, Timer, Trash2, UploadCloud, FileText, Ban,
  FileSignature
} from "lucide-react";
import Header from "../components/header";

export default function ProjectDetail() {
  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return "Just now";
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    
    return past.toLocaleDateString();
  };

  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("auth_token");
  const [user, setUser] = useState([])
  const [projects, setProjects] = useState([])
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    cover_letter: "",
    duration_days: "",
    price_offer: ""
  });
  const [messageInputs, setMessageInputs] = useState({}); // { applicantId: text }
  const [sendingMessage, setSendingMessage] = useState({}); // { applicantId: boolean }
  const myProposalRef = useRef(null);

  // Sort applicants: current user's proposal first
  const sortedApplicants = useMemo(() => {
    if (!project?.applicants || !user?.id) return project?.applicants || [];
    return [...project.applicants].sort((a, b) => {
      if (a.id === user.id) return -1;
      if (b.id === user.id) return 1;
      return 0;
    });
  }, [project?.applicants, user?.id]);

  const userHasApplied = useMemo(() => {
    return sortedApplicants.some(a => a.id === user?.id);
  }, [sortedApplicants, user?.id]);

  // Auto-scroll to user's proposal
  useEffect(() => {
    if (userHasApplied && myProposalRef.current && !loading) {
      setTimeout(() => {
        myProposalRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    }
  }, [userHasApplied, loading]);

  useEffect(() => {
    console.log(token)
    fetch("http://127.0.0.1:8000/api/me", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    })
      .then((response) => {
        return response.json().then((data) => {
          if (!response.ok) {
            throw data;
          }
          return data;
        });
      })
      .then((data) => {
        setUser(data.user);
        console.log(data.user);
      })
      .catch((error) => {
        console.error("Error fetching user info:", error);
      });
  }, [])

  useEffect(() => {
    if (!project?.user_id) return;
    fetch(`http://127.0.0.1:8000/api/project/mine/${project.user_id}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    })
      .then((response) => {
        return response.json().then((data) => {
          if (!response.ok) {
            throw data;
          }
          return data;
        });
      })
      .then((data) => {
        setProjects(data.projects);
      })
      .catch((error) => {
        console.error("Error fetching owner projects:", error);
      });
  }, [project?.user_id])

  useEffect(() => {
    console.log(projects)
  }, [projects])

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/projects/${id}`, {
          headers: {
            "Accept": "application/json",
          },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to fetch project details");
        setProject(data.project);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
          <p className="text-gray-500 font-medium font-sans">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 font-sans">Oops! Something went wrong</h2>
          <p className="text-gray-500 mb-8 font-sans">{error || "Project not found"}</p>
          <Link to="/projects" className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all font-sans">
            Browse Projects
          </Link>
        </div>
      </div>
    );
  }

  const getStatusStyle = (status) => {
    const styles = {
      open: "bg-emerald-50 text-emerald-600 border-emerald-100",
      submitted: "bg-blue-50 text-blue-600 border-blue-100",
      draft: "bg-gray-50 text-gray-500 border-gray-100",
      rejected: "bg-red-50 text-red-600 border-red-100",
      cancelled: "bg-slate-50 text-slate-500 border-slate-100",
    };
    return styles[status] || "bg-gray-50 text-gray-500 border-gray-100";
  };


  const handleAction = async (action, confirmMsg) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;

    setActionLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/projects/${id}/${action}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw data;

      setProject(prev => ({ ...prev, status: data.project.status }));
    } catch (err) {
      alert(err.message || `Failed to ${action} project`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleClose = async () => {
    if (!window.confirm("Are you sure you want to close this project? It will no longer accept new proposals.")) return;

    setActionLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/projects/${id}/close`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw data;

      setProject(prev => ({ ...prev, status: 'closed' }));
    } catch (err) {
      alert(err.message || "Failed to close project");
    } finally {
      setActionLoading(false);
    }
  };

    const handleApply = async (e) => {
      e.preventDefault();
      setActionLoading(true);
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/projects/${id}/apply`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify(formData)
        });
        const data = await response.json();
        if (!response.ok) throw data;

        alert(data.message);
        window.location.reload();
      } catch (err) {
        alert(err.message || "Failed to submit proposal");
      } finally {
        setActionLoading(false);
      }
    };

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSendMessage = async (applicantId) => {
      const msg = messageInputs[applicantId];
      if (!msg || !msg.trim()) return;

      setSendingMessage(prev => ({ ...prev, [applicantId]: true }));
      try {
        const response = await fetch("http://127.0.0.1:8000/api/messages/send", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify({
            project_id: project.id,
            freelancer_id: applicantId,
            message: msg
          })
        });
        const data = await response.json();
        if (!response.ok) throw data;

        alert("Message sent!");
        setMessageInputs(prev => ({ ...prev, [applicantId]: "" }));
      } catch (err) {
        alert(err.message || "Failed to send message");
      } finally {
        setSendingMessage(prev => ({ ...prev, [applicantId]: false }));
      }
    };

    return (
      <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 pb-20">
        <Header />

        {/* Top Banner / Breadcrumbs */}
        <div className="bg-[#fafafa] border-gray-100 py-6 mt-2">
          <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
              <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <Link to="/projects" className="hover:text-gray-900 transition-colors">Projects</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-900 truncate max-w-[200px]">{project.title}</span>
            </nav>
            <h1 className="text-3xl md:text-3xl  text-gray-900 leading-tight">
              {project.title}
            </h1>
          </div>
        </div>

        <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Sidebar - Left side as per structure */}
            <div className="lg:w-1/3 order-1 lg:order-2 space-y-6">

              {/* Action Buttons for Owners / Non-Owners */}
              <div className="mb-6 space-y-4">
                {user?.id === project.user_id ? (
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 pb-4 border-b border-gray-50">Management Actions</h3>
                    <div className="space-y-3">
                      {project.status === "draft" && (
                        <button
                          onClick={() => handleAction("publish", "Are you sure you want to publish this project for review?")}
                          disabled={actionLoading}
                          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                          Publish Project
                        </button>
                      )}
                      {project.status === "submitted" && (
                        <>
                          <button
                            onClick={() => handleAction("cancel", "Are you sure you want to cancel this project?")}
                            disabled={actionLoading}
                            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold hover:bg-slate-200 transition-all disabled:opacity-50"
                          >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />}
                            Cancel Project
                          </button>
                          <button
                            onClick={() => handleAction("withdraw", "Withdraw and save as draft?")}
                            disabled={actionLoading}
                            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl font-bold hover:bg-amber-100 transition-all disabled:opacity-50"
                          >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                            Save as Draft
                          </button>
                        </>
                      )}
                      {project.status !== "closed" && (
                        <button
                          onClick={handleClose}
                          disabled={actionLoading}
                          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition-all disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />}
                          Close Project
                        </button>
                      )}
                    </div>
                  </div>
                ) : user?.typeUser === "freelancer" && (
                  <button className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 active:scale-[0.98] transition-all">
                    <Send className="w-5 h-5" />
                    Apply for this project
                  </button>
                )}
              </div>

              {/* Project Summary Card */}
              <div className="bg-white border border-gray-100 rounded-l p-6 shadow-sm">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 pb-4 border-b border-gray-50">Project Card</h3>
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-500">Project Status</span>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(project.status)}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-500">Posted Date</span>
                    <span className="text-sm font-bold text-gray-900">
                      {new Date(project.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-500">Budget</span>
                    <span className="text-sm font-bold text-gray-900">
                      ${project.budget_min} - ${project.budget_max}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-500">Execution Time</span>
                    <span className="text-sm font-bold text-gray-900">{project.duration_days} Days</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-semibold text-gray-500">Proposals</span>
                    <span className="text-sm font-bold text-gray-900">
                      {project.applicants_count > 0 ? `${project.applicants_count}` : "0"}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-gray-50">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Skills Required</h4>
                    <div className="flex flex-wrap gap-2 items-center">
                      <Tag className="w-3.5 h-3.5" />
                      {project.skills?.map(skill => (
                        <span key={skill.id} className="px-3 py-1 bg-gray-550 text-gray-800 text-[10px] font-bold rounded-lg border border-gray-300 flex items-center gap-1.5">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Client Info Card */}
              <div className="bg-white border border-gray-100 rounded-l p-6 shadow-sm">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 pb-4 border-b border-gray-50">Project Owner</h3>
                <div className="flex items-center gap-4 mb-6">
                  
                  <div>
                    <h4 className="font-extrabold text-gray-900 leading-tight">
                      {project.user?.name} <span className="uppercase">{project.user?.last_name.slice(0,1)}.</span>
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Shield className="w-3 h-3 text-emerald-500" /> Verified Client
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-500">Registration Date</span>
                    <span className="font-bold text-gray-900">
                      {new Date(project.user?.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-500">Employment Rate</span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-400 text-[10px] font-bold rounded uppercase">Not Yet Rated</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-500">Open Projects</span>
                    <span className="font-bold text-gray-900">
                      {Array.isArray(projects)
                        ? projects.filter(p => p?.status?.trim().toLowerCase() === "open").length
                        : 1}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-500">Projects in Progress</span>
                    <span className="font-bold text-gray-900">
                      {Array.isArray(projects)
                        ? projects.filter(p => p?.status?.trim().toLowerCase() === "in_progress").length
                        : 1}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-500">Communications</span>
                    <span className="font-bold text-gray-900">0</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Main Content - Right side */}
            <div className="lg:w-2/3 order-2 lg:order-1 space-y-8">
              <div className="bg-white border border-gray-100 rounded-l p-8 md:p-10 shadow-sm h-fit">
                <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-3 pb-6 border-b border-gray-50">
                  <div className="w-1.5 h-6 bg-gray-900 rounded-full"></div>
                  Project Details
                </h2>

                <div className="prose prose-gray max-w-none min-w-0">
                  <div className="text-gray-600 leading-relaxed whitespace-pre-wrap text-[15px] break-all">
                    {project.description}
                  </div>
                </div>
              </div>

              {/* Proposal Submission Section */}
              {user?.id !== project.user_id && project.status !== "closed" && (
                <div className="bg-white border border-gray-100 rounded-l p-8 md:p-10 shadow-sm h-fit">
                  <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-3 pb-6 border-b border-gray-50">
                    <div className="w-1.5 h-6 bg-[#2563eb] rounded-full"></div>
                    Apply to this Project
                  </h2>

                  {user?.typeUser === "client" || user?.typeUser === "business owner" ? (
                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 text-amber-700">
                      <div className="flex items-center gap-3 mb-2">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-bold">Restricted Action</span>
                      </div>
                      <p className="text-sm leading-relaxed">
                        You cannot submit a proposal on this project because your account type is "business owner."
                        Change your account type to freelancer if you want to submit proposals on projects.
                      </p>
                    </div>
                  ) : user?.typeUser === "freelancer" ? (
                    <form onSubmit={handleApply} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Your Offer ($)</label>
                          <div className="relative">
                            <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              name="price_offer"
                              required
                              value={formData.price_offer}
                              onChange={handleInputChange}
                              placeholder="0.00"
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Estimated Duration (Days)</label>
                          <div className="relative">
                            <Timer className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              name="duration_days"
                              required
                              value={formData.duration_days}
                              onChange={handleInputChange}
                              placeholder="7"
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-bold text-gray-700">Cover Letter</label>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider"></span>
                        </div>
                        <textarea
                          name="cover_letter"
                          required
                          rows={6}
                          value={formData.cover_letter}
                          onChange={handleInputChange}
                          placeholder="Tell the client why you're the best fit for this project..."
                          className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="w-full md:w-auto flex items-center justify-center gap-3 px-10 py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 active:scale-[0.98] transition-all  disabled:opacity-50"
                      >
                        {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        Submit Proposal
                      </button>
                    </form>
                  ) : (
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center">
                      <p className="text-gray-500 font-medium">Please log in as a freelancer to apply for this project.</p>
                    </div>
                  )}
                </div>
              )}

              {/* List of Proposals */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 px-2">
                  <FileSignature className="w-5 h-5 text-gray-400" />
                  Submitted Proposals ({project.applicants?.length || 0})
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {sortedApplicants.length > 0 ? (
                    sortedApplicants.map((applicant) => {
                      const isOwnProposal = applicant.id === user?.id;
                      return (
                        <div
                          key={applicant.id}
                          ref={isOwnProposal ? myProposalRef : null}
                          className={`bg-white border rounded-l p-6 shadow-sm hover:shadow-md transition-all ${
                            isOwnProposal
                              ? "border-blue-200 ring-2 ring-blue-100"
                              : "border-gray-100"
                          }`}
                        >
                          {isOwnProposal && (
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-blue-50">
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Your Proposal</span>
                            </div>
                          )}
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                              <img src={applicant.profile ? applicant.profile : "/profileUser.webP"} alt="" className="w-full h-full object-cover rounded-full" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                                <div>
                                  <h4 className="font-bold text-gray-900 leading-tight">
                                    {applicant.name} {applicant.last_name}
                                  </h4>
                                  <p className="text-xs text-gray-500 mt-0.5">{applicant.specialization || "Expert Freelancer"}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                  {(user?.id === project.user_id || isOwnProposal) && (
                                    <div className="flex items-center gap-3 text-xs font-bold">
                                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
                                        ${applicant.pivot?.price_offer}
                                      </span>
                                      <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                                        {applicant.pivot?.duration_days} Days
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold tracking-wider uppercase">
                                    <Clock className="w-3 h-3" />
                                    {formatRelativeTime(applicant.pivot?.created_at)}
                                  </div>
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 leading-relaxed break-all">
                                {(user?.id === project.user_id || isOwnProposal)
                                  ? applicant.pivot?.cover_letter 
                                  : (applicant.pivot?.cover_letter?.length < 130
                                      ? applicant.pivot.cover_letter
                                      : applicant.pivot.cover_letter.slice(0, 130) + "...")}
                              </p>

                              {/* Message Input for Owner */}
                              {user?.id === project.user_id && (
                                <div className="mt-6 pt-6 border-t border-gray-50">
                                  <div className="flex gap-3">
                                    <input
                                      type="text"
                                      placeholder={`Send a message to ${applicant.name}...`}
                                      value={messageInputs[applicant.id] || ""}
                                      onChange={(e) => setMessageInputs(prev => ({ ...prev, [applicant.id]: e.target.value }))}
                                      className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                                    />
                                    <button
                                      onClick={() => handleSendMessage(applicant.id)}
                                      disabled={sendingMessage[applicant.id] || !messageInputs[applicant.id]?.trim()}
                                      className="px-5 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-xs hover:bg-gray-800 transition-all disabled:opacity-50 flex items-center gap-2"
                                    >
                                      {sendingMessage[applicant.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                                      Send
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="bg-white border border-dashed border-gray-200 rounded-l p-10 text-center">
                      <p className="text-gray-400 text-sm font-medium">No proposals submitted yet. Be the first to apply!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    );
  }

import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  CheckCircle, XCircle, Clock, User, Calendar, 
  Briefcase, AlertCircle, Loader2, ChevronLeft, Tag,
  Globe, Mail, Shield
} from "lucide-react";
import Header from "../components/header";

export default function ProjectDetailReview() {
  const { idProject } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      const token = localStorage.getItem("auth_token");
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/admin/projects/${idProject}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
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
  }, [idProject]);

  const handleAction = async (action) => {
    setActionLoading(true);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/projects/${idProject}/${action}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Failed to ${action} project`);
      
      // Navigate back to list after success
      navigate("/admin/projects-under-review");
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Loading project details...</p>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-500 mb-8">{error || "Project not found"}</p>
          <Link to="/admin/projects-under-review" className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all">
            <ChevronLeft className="w-4 h-4" /> Back to Review List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 pb-20">
      <Header />
      
      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Navigation */}
        <div className="mb-8">
          <button 
            onClick={() => navigate("/admin/projects-under-review")}
            className="group flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center group-hover:border-gray-300 transition-all shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </div>
            Back to Submissions
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-gray-100 rounded-l p-8 md:p-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {project.status}
                </span>
                <span className="text-sm text-gray-400 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Submitted on {new Date(project.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 leading-tight">
                {project.title}
              </h1>

              <div className="prose prose-gray max-w-none">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  Project Description
                </h3>
                <div className="text-gray-600 leading-relaxed whitespace-pre-wrap text-base break-words overflow-hidden">
                  {project.description}
                </div>
              </div>

              {project.skills?.length > 0 && (
                <div className="mt-12 pt-10 border-t border-gray-50">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Required Expertise</h3>
                  <div className="flex flex-wrap gap-2 items-center">
                    <Tag className="w-4 h-4 text-gray-400" />
                    {project.skills.map(skill => (
                      <span key={skill.id} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-gray-50 text-gray-700 text-xs font-bold rounded-l border border-gray-100 hover:bg-gray-100 transition-colors">
                        
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Actions */}
          <div className="space-y-6">
            
            {/* Client Card */}
            <div className="bg-white border border-gray-100 rounded-l p-8 shadow-sm">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">About the Client</h3>
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={project.user?.profile ? project.user.profile : "/profileUser.webP"}
                  alt="User avatar"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-bold text-gray-900 text-lg leading-tight">
                    {project.user?.name} {project.user?.last_name}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">Client Member</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{project.user?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span>Account Verified</span>
                </div>
              </div>
            </div>

            {/* Budget/Timeline Card */}
            <div className="bg-white border border-gray-100 rounded-l p-8 shadow-sm">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Budget & Timeline</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Est. Budget</p>
                    <p className="text-xl font-extrabold text-gray-900">
                      {project.budget_min && project.budget_max 
                        ? `$${project.budget_min} - $${project.budget_max}` 
                        : "Fixed Price TBD"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Duration</p>
                    <p className="text-xl font-extrabold text-gray-900">
                      {project.duration_days ? `${project.duration_days} Days` : "Project Specific"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            

          </div>
          <div className="mx-auto flex flex-col items-center justify-center w-full max-w-md p-8 rounded-l text-black">
            <div className="flex flex-col gap-3 w-full items-center">

              <button
                onClick={() => handleAction("approve")}
                disabled={actionLoading}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gray-900/90 text-white rounded-2xl font-bold hover:bg-gray-950/80 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                Approve
              </button>

              <button
                onClick={() => handleAction("reject")}
                disabled={actionLoading}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-600/90 text-white rounded-2xl font-bold hover:bg-red-700/90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
                Reject
              </button>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

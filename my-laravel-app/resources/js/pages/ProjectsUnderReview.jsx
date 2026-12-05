import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import { 
  CheckCircle, XCircle, Clock, User, Calendar, 
  Briefcase, AlertCircle, Loader2, ChevronRight, Search,
  Tag
} from "lucide-react";
import Header from "../components/header";

export default function ProjectsUnderReview() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/projects/submitted", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/projects/${id}/${action}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Failed to ${action} project`);
      
      // Update local state
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredProjects = projects
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .filter(p =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.user?.name + " " + p.user?.last_name).toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Projects <span className="text-gray-500">Under Review</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Approve or reject project submissions from clients.
            </p>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search projects or clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 transition w-full md:w-80"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading submissions...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-center gap-4 text-red-700">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-20 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No projects to review</h3>
            <p className="text-gray-500 max-w-xs mx-auto text-sm">
              All caught up! There are currently no projects waiting for approval.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">
                        {project.status}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <Link to={`/admin/projects-under-review/${project.id}`}>
                      <h2 className="text-[24px]  text-black mb-2 group-hover:transition-colors">
                        {project.title}
                      </h2>
                    </Link>
                    
                    <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed max-w-3xl">
                      {project.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600">
                          <img src={project.user?.profile ? project.user.profile :"/profileUser.webP"} className="rounded-full " alt="" />
                        </div>
                        <span className="font-medium text-gray-700">
                          {project.user?.name} {project.user?.last_name}
                        </span>
                        <span className="text-xs text-gray-400 text-gray-300">|</span>
                        <span className="text-xs">Client</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-700">
                          {project.budget_min && project.budget_max 
                            ? `$${project.budget_min} - $${project.budget_max}` 
                            : "Budget TBD"}
                        </span>
                      </div>
                    </div>

                    {project.skills?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-4">
                        <Tag className="w-4 h-4 text-gray-400" />

                        {project.skills.map(skill => (
                          <span key={skill.id} className="text-[10px] font-semibold bg-gray-50 text-gray-500 px-2 py-0.5 rounded border border-gray-100">
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 lg:border-l lg:pl-8 border-gray-100">
                    <button
                      onClick={() => handleAction(project.id, "reject")}
                      disabled={actionLoading === project.id}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {actionLoading === project.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      Reject
                    </button>
                    
                    <button
                      onClick={() => handleAction(project.id, "approve")}
                      disabled={actionLoading === project.id}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold bg-gray-900 text-white hover:bg-gray-800 active:scale-[0.98] transition-all shadow-lg shadow-gray-200 disabled:opacity-50"
                    >
                      {actionLoading === project.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Approve
                    </button>
                  </div>
                  
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

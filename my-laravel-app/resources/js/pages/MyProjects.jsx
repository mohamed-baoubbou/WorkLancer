import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Plus, Search, Filter, Clock, CheckCircle, 
  XCircle, Briefcase, Calendar,  MoreVertical, ChevronRight, ChevronLeft, Loader2, AlertCircle, FileText,
  LayoutGrid, List as ListIcon, Tag, Trash2, Ban, UploadCloud
} from "lucide-react";
import Header from "../components/header";

export default function MyProjects() {
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [withdrawing, setWithdrawing] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 7;

  const fetchUser = useCallback(async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/me", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw data;
      setUser(data.user);
    } catch (err) {
      console.error("Error fetching user info:", err);
      navigate("/login");
    }
  }, [token, navigate]);

  const fetchProjects = useCallback(async (userId) => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/project/mine/${userId}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw data;
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const handleProjectAction = async (id, action, confirmMsg) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    
    setWithdrawing(id);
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
      
      // Update local state
      let newStatus;
      if (action === 'withdraw') newStatus = 'draft';
      else if (action === 'cancel') newStatus = 'cancelled';
      else if (action === 'publish') newStatus = 'submitted';
      
      setProjects(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    } catch (err) {
      alert(err.message || `Failed to ${action} project`);
    } finally {
      setWithdrawing(null);
      setOpenMenu(null);
    }
  };

  const handleClose = async (id) => {
    if (!window.confirm("Are you sure you want to close this project? It will no longer accept new proposals.")) return;
    
    setWithdrawing(id);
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
      
      setProjects(prev => prev.map(p => p.id === id ? { ...p, status: 'closed' } : p));
    } catch (err) {
      alert(err.message || "Failed to close project");
    } finally {
      setWithdrawing(null);
      setOpenMenu(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user?.id) {
      fetchProjects(user.id);
    }
  }, [user, fetchProjects]);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === "all" || project.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getStatusBadge = (status) => {
    const styles = {
      underReview: "bg-blue-50 text-blue-600 border-blue-100",
      draft: "bg-gray-100 text-gray-600 border-gray-200",
      open: "bg-emerald-50 text-emerald-600 border-emerald-100",
      rejected: "bg-red-50 text-red-600 border-red-100",
      in_progress: "bg-amber-50 text-amber-600 border-amber-100",
      closed: "bg-gray-200 text-gray-700 border-gray-300",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || "bg-gray-50 text-gray-500 border-gray-100"}`}>
        {status.replace("_", " ")}
      </span>
    );
  };

  const filters = [
    { id: "all", label: "All Projects", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "submitted", label: "Under Review", icon: <Clock className="w-4 h-4" /> },
    { id: "open", label: "Active / Open", icon: <CheckCircle className="w-4 h-4" /> },
    { id: "draft", label: "Drafts", icon: <FileText className="w-4 h-4" /> },
    { id: "rejected", label: "Rejected", icon: <XCircle className="w-4 h-4" /> },
    { id: "cancelled", label: "Cancelled", icon: <Ban className="w-4 h-4" /> },
  ];
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (openMenu && !e.target.closest(".project-menu-container")) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openMenu]);

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              My <span className="text-gray-500">Projects</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and track all your posted project opportunities.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search your projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 transition w-full md:w-64 shadow-sm"
              />
            </div>
            <Link 
              to="/project/create"
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm  hover:bg-gray-800 transition shadow-lg shadow-gray-200"
            >
              <Plus className="w-4 h-4" /> Create Project
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Filter className="w-3.5 h-3.5" /> Filter by Status
              </h3>
              <nav className="space-y-1">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      activeFilter === filter.id 
                        ? "bg-gray-900 text-white shadow-md shadow-gray-200" 
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {filter.icon}
                      {filter.label}
                    </div>
                    {activeFilter !== filter.id && (
                      <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-md font-bold">
                        {projects.filter(p => filter.id === "all" || p.status === filter.id).length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 shadow-xl shadow-gray-200 text-white hidden lg:block">
              <h4 className="font-bold text-sm mb-2">Need Help?</h4>
              <p className="text-xs text-gray-400 leading-relaxed mb-4">
                Check our documentation on how to manage your projects effectively.
              </p>
              <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition">
                View Tutorials
              </button>
            </div>
          </aside>

          {/* Project List */}
          <div className="flex-1">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Loading your projects...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-center gap-4 text-red-700 shadow-sm">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            ) : currentProjects.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-20 text-center shadow-sm">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-500 max-w-xs mx-auto text-sm leading-relaxed">
                  {searchTerm 
                    ? "We couldn't find any projects matching your search." 
                    : "You haven't posted any projects in this category yet."}
                </p>
                {!searchTerm && (
                  <Link 
                    to="/project/create"
                    className="mt-8 inline-flex items-center gap-2 text-gray-900 font-bold hover:underline"
                  >
                    Post your first project <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6">
                  {currentProjects.map((project) => (
                    <div key={project.id} className="bg-white border border-gray-100 rounded-l p-6 shadow-sm hover:shadow-md transition-all group relative overflow-vidible">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            {getStatusBadge(project.status === "submitted" ? "underReview" : project.status)}
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(project.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          
                          <Link to={`/projects/${project.id}`}>
                            <h2 className="text-[24px] text-gray-900 mb-2 group-hover:underline group-hover: transition-colors group-hover:text-gray-700">
                              {project.title}
                            </h2>
                          </Link>
                          
                          <p className="text-sm text-gray-600 mb-4 leading-relaxed max-w-3xl">
                            {project.description.length > 85
                              ? project.description.slice(0, 85) + "..."
                              : project.description}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-6 text-sm">
                            <div className="flex items-center gap-1.5 font-medium text-gray-700">
                              <Briefcase className="w-4 h-4 text-gray-400" />
                              {project.budget_min && project.budget_max 
                                ? `$${project.budget_min} - $${project.budget_max}` 
                                : "Fixed Price"}
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-gray-700">
                              <Clock className="w-4 h-4 text-gray-400" />
                              {project.duration_days ? `${project.duration_days} days` : "Not set"}
                            </div>
                            
                          </div>
                          <div className="mt-4">
                            {project.skills?.length > 0 && (
                              <div className="flex items-center gap-1.5">
                                <Tag className="w-4 h-4 text-gray-400" />
                                <div className="flex flex-wrap gap-1.5">
                                  {project.skills.slice(0, 3).map(skill => (
                                    <span key={skill.id} className="text-[10px] font-semibold bg-gray-50 text-gray-500 px-2 py-0.5 rounded border border-gray-100">
                                      {skill.name}
                                    </span>
                                  ))}
                                  {project.skills.length > 3 && (
                                    <span className="text-[10px] text-gray-400 font-bold">+{project.skills.length - 3} more</span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 lg:border-l lg:pl-8 border-gray-100">
                          
                          
                          <Link 
                            to={`/projects/${project.id}`}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            View Details
                          </Link>
                          
                          <div className="relative project-menu-container">
                            <button 
                              onClick={() => setOpenMenu(openMenu === project.id ? null : project.id)}
                              className={`p-2.5 rounded-xl border transition-all shadow-sm ${
                                openMenu === project.id 
                                  ? "bg-gray-900 border-gray-900 text-white" 
                                  : "border-gray-200 text-gray-400 hover:text-gray-900 hover:bg-gray-50"
                              }`}
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>

                            {openMenu === project.id && (
                              <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-2xl shadow-gray-200 z-[9999] py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="px-4 py-2 mb-1 border-b border-gray-50">
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Project Actions</p>
                                </div>
                                
                                {project.status === "submitted" ? (
                                  <>
                                    <button 
                                      onClick={() => handleProjectAction(project.id, "cancel", "Are you sure you want to cancel this project?")}
                                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors text-left"
                                    >
                                      <Ban className="w-4 h-4" />
                                      Cancel Project
                                    </button>
                                    <button 
                                      onClick={() => handleProjectAction(project.id, "withdraw", "Withdraw and save as draft?")}
                                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-amber-600 hover:bg-amber-50 transition-colors text-left"
                                    >
                                      <FileText className="w-4 h-4" />
                                      Save as Draft
                                    </button>
                                  </>
                                ) : project.status === "draft" ? (
                                  <button 
                                    onClick={() => handleProjectAction(project.id, "publish", "Are you sure you want to publish this project?")}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition-colors text-left"
                                  >
                                    <UploadCloud className="w-4 h-4" />
                                    Publish Project
                                  </button>
                                ) : (
                                  <div className="px-4 py-3 text-xs text-gray-400 italic">
                                    No administrative actions available for {project.status} status.
                                  </div>
                                )}
                                
                                {project.status !== "closed" && (
                                  <div className="border-t border-gray-50 mt-1 pt-1">
                                    <button 
                                      onClick={() => handleClose(project.id)}
                                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                                    >
                                      <Ban className="w-4 h-4" />
                                      Close Project
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-2">
                    <button
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => paginate(i + 1)}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${
                          currentPage === i + 1
                            ? "bg-gray-900 text-white shadow-lg shadow-gray-200"
                            : "bg-white border border-gray-200 text-gray-600 hover:border-gray-900 hover:text-gray-900"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Search, Filter, Clock, CheckCircle, Briefcase, 
  Calendar, ChevronRight, ChevronLeft, Loader2, 
  AlertCircle, Tag, MapPin, DollarSign, ListFilter,
  ArrowUpDown, User, Star, ChevronDown, Timer, MessageSquare,
  FileSignature
} from "lucide-react";
import Header from "../components/header";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters & Sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [budgetRange, setBudgetRange] = useState({ min: "", max: "" });
  const [proposalsRange, setProposalsRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("recent"); // 'recent' or 'matches'
  
  // Pagination
  const [pagination, setPagination] = useState({
    total: 0,
    per_page: 25,
    current_page: 1,
    last_page: 1
  });

  const fetchProjects = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page,
        sort_by: sortBy,
        search: searchTerm,
      });
      
      if (selectedCategories.length > 0) queryParams.append("category_ids", selectedCategories.join(","));
      if (budgetRange.min) queryParams.append("budget_min", budgetRange.min);
      if (budgetRange.max) queryParams.append("budget_max", budgetRange.max);
      if (proposalsRange.min) queryParams.append("proposals_min", proposalsRange.min);
      if (proposalsRange.max) queryParams.append("proposals_max", proposalsRange.max);

      const response = await fetch(`http://127.0.0.1:8000/api/projects?${queryParams.toString()}`, {
        headers: { "Accept": "application/json" }
      });
      const data = await response.json();
      if (!response.ok) throw data;
      
      setProjects(data.projects || []);
      setPagination(data.pagination || { total: 0, per_page: 25, current_page: 1, last_page: 1 });
    } catch (err) {
      setError(err.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [sortBy, searchTerm, selectedCategories, budgetRange, proposalsRange]);

  const fetchFilters = useCallback(async () => {
    try {
      // Assuming these endpoints exist or I'll need to adjust
      const [catRes, skillRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/categories"),
        fetch("http://127.0.0.1:8000/api/skills")
      ]);
      const catData = await catRes.json();
      const skillData = await skillRes.json();
      
      setCategories(catData.categories || []);
      setSkills(skillData.skills || []);
    } catch (err) {
      console.error("Error loading filters:", err);
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    setPagination(prev => ({ ...prev, current_page: 1 }));
  }, [sortBy, searchTerm, selectedCategories, budgetRange, proposalsRange]);

  useEffect(() => {
    fetchProjects(pagination.current_page);
  }, [fetchProjects, pagination.current_page]);

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, current_page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleCategory = (catId) => {
    setSelectedCategories(prev => 
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-6">
        
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Area - Left Side */}
          <div className="flex-1 order-2 lg:order-2">
            
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Open Projects</h1>
                <p className="text-sm text-gray-500 mt-1">Found {pagination.total} projects matching your criteria</p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all cursor-pointer shadow-sm"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="matches">Best Matches</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32  mt-6">
                <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Fetching the latest projects...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-red-600 flex items-center gap-3">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-[2rem] p-20 text-center shadow-sm">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-500 max-w-xs mx-auto text-sm leading-relaxed">
                  We couldn't find any projects matching your current filters. Try adjusting your search or categories.
                </p>
              </div>
            ) : (
                    <div className="space-y-4 mt-18">
                      {projects.map((project) => (
                        <div
                          key={project.id}
                          className="bg-white h-[250px] border border-gray-100 rounded-l p-6 shadow-sm hover:shadow-md transition-all group flex"
                        >
                          {/* LEFT SIDE */}
                          <div className="flex-1 flex flex-col justify-between pr-6 min-w-0">
                            {/* TOP INFO */}
                            <div>
                              <div className="flex items-center gap-3 mb-3">
                                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded uppercase tracking-wider border border-emerald-100">
                                  {project.status}
                                </span>

                                <span className="text-[11px] text-gray-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(project.created_at).toLocaleDateString()}
                                </span>
                              </div>

                              <Link to={`/projects/${project.id}`} className="block">
                                <h2 className="text-lg font-semibold text-gray-900 group-hover:text-gray-700 group-hover:underline transition-colors leading-tight mb-5">
                                  {project.title}
                                </h2>
                              </Link>

                              <p className="text-sm text-gray-600 mt-2 leading-relaxed line-clamp-3 break-all">
                                {project.description}
                              </p>
                            </div>

                            {/* BOTTOM INFO */}
                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-gray-500 mt-auto">
                              <div className="flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5" />
                                {project.user?.name} <span className="uppercase">{project.user?.last_name.slice(0, 1)}.</span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <DollarSign className="w-3.5 h-3.5" />
                                ${project.budget_min} - ${project.budget_max}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <Timer className="w-3.5 h-3.5" />
                                {project.duration_days} days
                              </div>

                              <div className="flex items-center gap-1.5 border-l pl-4 border-gray-100">
                                <FileSignature className="w-3.5 h-3.5 text-gray-400" />

                                {project.applicants_count > 0 ? (
                                  <span className="font-bold text-gray-900">
                                    {project.applicants_count} proposals
                                  </span>
                                ) : (
                                  <span className="text-gray-800 font-bold">
                                    Add the first apply
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* RIGHT SIDE */}
                          <div className="flex flex-col justify-between items-end gap-4 min-w-[140px]">

                            <Link
                              to={`/projects/${project.id}`}
                              className="w-[150px] flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200/50"
                            >
                              View & Apply
                            </Link>

                            <div className="flex flex-wrap justify-end gap-1.5">
                              {project.skills?.slice(0, 3).map((skill) => (
                                <span
                                  key={skill.id}
                                  className="px-2 py-0.5 bg-gray-50 text-gray-500 text-[10px] font-bold rounded border border-gray-100"
                                >
                                  {skill.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* PAGINATION */}
                      {pagination.last_page > 1 && (
                        <div className="mt-12 flex items-center justify-center gap-2">
                          <button
                            onClick={() => handlePageChange(pagination.current_page - 1)}
                            disabled={pagination.current_page === 1}
                            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>

                          {[...Array(pagination.last_page)].map((_, i) => (
                            <button
                              key={i}
                              onClick={() => handlePageChange(i + 1)}
                              className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${pagination.current_page === i + 1
                                  ? "bg-gray-900 text-white shadow-lg shadow-gray-200"
                                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-900 hover:text-gray-900"
                                }`}
                            >
                              {i + 1}
                            </button>
                          ))}

                          <button
                            onClick={() => handlePageChange(pagination.current_page + 1)}
                            disabled={pagination.current_page === pagination.last_page}
                            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
            )}
          </div>

          {/* Sidebar - Right Side as per structure */}
          <aside className="lg:w-80 space-y-6 order-1 lg:order-1">
            
            {/* Search Box */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-gray-400" />
                Search Projects
              </h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Design, Development..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
              </div>
            </div>

            {/* Categories (Multi-select) */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ListFilter className="w-4 h-4 text-gray-400" />
                Categories
              </h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {categories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-3 group cursor-pointer">
                    <div className="relative flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-200 transition-all checked:border-gray-900 checked:bg-gray-900 hover:border-gray-300"
                      />
                      <CheckCircle className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none left-1/2 -translate-x-1/2" />
                    </div>
                    <span className={`text-sm transition-colors ${selectedCategories.includes(cat.id) ? "text-gray-900 font-bold" : "text-gray-500 group-hover:text-gray-700"}`}>
                      {cat.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Budget Range */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                Budget Range
              </h3>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={budgetRange.min}
                  onChange={(e) => setBudgetRange(prev => ({ ...prev, min: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
                <span className="text-gray-300">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={budgetRange.max}
                  onChange={(e) => setBudgetRange(prev => ({ ...prev, max: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
              </div>
            </div>

            {/* Proposals Filter */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-gray-400" />
                Proposals Count
              </h3>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={proposalsRange.min}
                  onChange={(e) => setProposalsRange(prev => ({ ...prev, min: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
                <span className="text-gray-300">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={proposalsRange.max}
                  onChange={(e) => setProposalsRange(prev => ({ ...prev, max: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
              </div>
            </div>

          </aside>
          
        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
      `}} />
    </div>
  );
}
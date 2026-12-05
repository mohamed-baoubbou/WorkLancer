import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Search, Filter, Clock, CheckCircle, XCircle, 
  Briefcase, Calendar, ChevronRight, ChevronLeft, 
  Loader2, AlertCircle, DollarSign, Timer, User,
  LayoutGrid, Ban, AlertTriangle
} from "lucide-react";
import Header from "../components/header";

export default function MyOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("auth_token");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const offersPerPage = 7;

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/my-offers", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
          },
        });
        const data = await response.json();
        if (!response.ok) throw data;
        setOffers(data.offers || []);
        console.log(data.offers || []);
      } catch (err) {
        setError(err.message || "Failed to load offers");
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, [token]);

  const filters = [
    { id: "all", label: "All Offers", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "open", label: "Waiting for acceptation", icon: <Clock className="w-4 h-4" /> },
    { id: "in_progress", label: "In Progress", icon: <CheckCircle className="w-4 h-4" /> },
    { id: "completed", label: "Completed", icon: <CheckCircle className="w-4 h-4" /> },
    { id: "rejected", label: "Rejected", icon: <XCircle className="w-4 h-4" /> },
    { id: "closed", label: "Closed", icon: <Ban className="w-4 h-4" /> },
  ];

  const filteredOffers = useMemo(() => {
    return offers
      .filter(offer => {
        const matchesSearch = offer.title.toLowerCase().includes(searchTerm.toLowerCase());
        const offerStatus = (offer.status || "").toLowerCase();
        const matchesFilter = activeFilter === "all" || offerStatus === activeFilter.toLowerCase();
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => new Date(b.applied_at) - new Date(a.applied_at));
  }, [offers, searchTerm, activeFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredOffers.length / offersPerPage);
  const indexOfLast = currentPage * offersPerPage;
  const indexOfFirst = indexOfLast - offersPerPage;
  const currentOffers = filteredOffers.slice(indexOfFirst, indexOfLast);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getStatusBadge = (status) => {
    const key = (status || "").toLowerCase();
    const styles = {
      open: "bg-emerald-50 text-emerald-600 border-emerald-100 px-2 py-1",
      in_progress: "bg-orange-50 text-orange-600 border-orange-100 px-2 py-1",
      completed: "bg-indigo-50 text-indigo-600 border-indigo-100 px-2 py-1",
      closed: "bg-gray-200 text-gray-700 border-gray-300 px-2 py-1",
      rejected: "bg-red-50 text-red-600 border-red-100 px-2 py-1",
    };
    const labels = {
      open: "Waiting for acceptation",
      in_progress: "In Progress",
      completed: "Completed",
      closed: "Closed",
      rejected: "Rejected",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[key] || "bg-gray-50 text-gray-500 border-gray-100"}`}>
        {labels[key] || status}
      </span>
    );
  };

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
    return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              My <span className="text-gray-500">Offers</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Track all the proposals you've submitted to projects.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search your offers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 transition w-full md:w-64 shadow-sm"
              />
            </div>
            <Link 
              to="/projects"
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm hover:bg-gray-800 transition shadow-lg shadow-gray-200"
            >
              <Briefcase className="w-4 h-4" /> Browse Projects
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
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900 "
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {filter.icon}
                      <span className={filter?.label =="Waiting for acceptation"?`text-xs`:""}>{filter.label}</span>
                    </div>
                    {activeFilter !== filter.id && (
                      <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-md font-bold">
                        {offers.filter(o => {
                          const oStatus = (o.status || "").toLowerCase();
                          if (filter.id === "all") return true;
                          return oStatus === filter.id.toLowerCase();
                        }).length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 shadow-xl shadow-gray-200 text-white hidden lg:block">
              <h4 className="font-bold text-sm mb-2">Tips</h4>
              <p className="text-xs text-gray-400 leading-relaxed mb-4">
                Write detailed cover letters and competitive offers to increase your chances of winning projects.
              </p>
              <Link to="/projects" className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition flex items-center justify-center">
                Find More Projects
              </Link>
            </div>
          </aside>

          {/* Offers List */}
          <div className="flex-1">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Loading your offers...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-center gap-4 text-red-700 shadow-sm">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            ) : currentOffers.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-20 text-center shadow-sm">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No offers found</h3>
                <p className="text-gray-500 max-w-xs mx-auto text-sm leading-relaxed">
                  {searchTerm 
                    ? "We couldn't find any offers matching your search." 
                    : offers.length === 0
                      ? "You haven't submitted any proposals yet."
                      : "No offers in this category."}
                </p>
                {offers.length === 0 && !searchTerm && (
                  <Link 
                    to="/projects"
                    className="mt-8 inline-flex items-center gap-2 text-gray-900 font-bold hover:underline"
                  >
                    Browse projects to apply <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6">
                  {currentOffers.map((offer) => (
                    <div key={offer.id} className="bg-white border border-gray-100 rounded-l p-6 shadow-sm hover:shadow-md transition-all group relative">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            {getStatusBadge(offer.status)}
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatRelativeTime(offer.applied_at)}
                            </span>
                          </div>
                          
                          <h2 className="text-[24px] text-black mb-2 group-hover:text-gray-700 transition-colors">
                            <Link to={`/projects/${offer.id}`} className="hover:underline">
                              {offer.title}
                            </Link>
                          </h2>
                          
                          <p className="text-sm text-gray-600 mb-4 leading-relaxed max-w-3xl">
                            {offer.description?.length > 85
                              ? offer.description.slice(0, 85) + "..."
                              : offer.description}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-6 text-sm">
                            <div className="flex items-center gap-1.5 font-medium text-gray-700">
                              <User className="w-4 h-4 text-gray-400" />
                              {offer.owner} <span className="uppercase">{offer.ownerLastName.slice(0,1)}.</span>
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-gray-700">
                              <DollarSign className="w-4 h-4 text-gray-400" />
                              ${offer.price_offer}
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-gray-700">
                              <Clock className="w-4 h-4 text-gray-400" />
                              {offer.duration_days ? `${offer.duration_days} days` : "Not set"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 lg:border-l lg:pl-8 border-gray-100">
                          <Link 
                            to={`/projects/${offer.id}`}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            View Details
                          </Link>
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

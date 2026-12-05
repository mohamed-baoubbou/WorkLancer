import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Search, User, Star, StarHalf, ChevronDown, Loader2, 
  AlertCircle, ListFilter, CheckCircle, ChevronLeft, ChevronRight,
  MapPin, Briefcase, Mail, ExternalLink
} from "lucide-react";
import Header from "../components/header";

export default function Freelancers() {
  const [freelancers, setFreelancers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minRating, setMinRating] = useState(0);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const freelancersPerPage = 10;

  const fetchFreelancers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/freelancers`, {
        headers: { "Accept": "application/json" }
      });
      const data = await response.json();
      if (!response.ok) throw data;
      
      setFreelancers(data.users || []);
      console.log(data.users);
    } catch (err) {
      setError(err.message || "Failed to load freelancers");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFilters = useCallback(async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/categories");
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  }, []);

  useEffect(() => {
    fetchFreelancers();
    fetchFilters();
  }, [fetchFreelancers, fetchFilters]);

  // Client-side filtering
  const filteredFreelancers = useMemo(() => {
  return freelancers.filter(freelancer => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      `${freelancer.name} ${freelancer.last_name}`.toLowerCase().includes(search) ||
      (freelancer.jobTitle || "").toLowerCase().includes(search) ||
      (freelancer.specialization || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.some(catName =>
        (freelancer.specialization || "").toLowerCase().includes(catName.toLowerCase()) ||
        (freelancer.skills ? JSON.parse(freelancer.skills) : [])
          .map(s => s.toLowerCase())
          .includes(catName.toLowerCase())
      );

    const matchesRating = (parseFloat(freelancer.average_rating) || 0) >= minRating;

    return matchesSearch && matchesCategory && matchesRating;
  });
}, [freelancers, searchTerm, selectedCategories, minRating]);
  // Unique categories for the sidebar
  const uniqueCategories = useMemo(() => {
    const seen = new Set();
    return categories.filter(cat => {
      const duplicate = seen.has(cat.name);
      seen.add(cat.name);
      return !duplicate;
    });
  }, [categories]);

  // Pagination logic
  const indexOfLast = currentPage * freelancersPerPage;
  const indexOfFirst = indexOfLast - freelancersPerPage;
  const currentFreelancers = filteredFreelancers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredFreelancers.length / freelancersPerPage);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleCategory = (catName) => {
    setSelectedCategories(prev => 
      prev.includes(catName) ? prev.filter(name => name !== catName) : [...prev, catName]
    );
    setCurrentPage(1);
  };

  const renderRating = (rating) => {
    if (!rating || rating === 0) {
      return (
        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100">
          <Star className="w-3.5 h-3.5 text-gray-300" />
          <span className="text-[11px] font-bold text-gray-400">Not rated yet</span>
        </div>
      );
    }

    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-1.5  px-2 py-0.5 rounded-lg  ">
        <div className="flex items-center gap-0.5">
          {[...Array(fullStars)].map((_, i) => (
            <Star key={`full-${i}`} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          ))}
          {hasHalfStar && (
            <StarHalf className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          )}
          {[...Array(emptyStars)].map((_, i) => (
            <Star key={`empty-${i}`} className="w-3.5 h-3.5 text-gray-200" />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-6">
        
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Area - Left Side */}
          <div className="flex-1 order-2 lg:order-2">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Expert Freelancers</h1>
                <p className="text-sm text-gray-500 mt-1">Found {filteredFreelancers.length} experts ready to work</p>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 mt-6">
                <Loader2 className="w-10 h-10 text-gray-900 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Finding best experts...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-red-600 flex items-center gap-3">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            ) : filteredFreelancers.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-[2rem] p-20 text-center shadow-sm">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <User className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No freelancers found</h3>
                <p className="text-gray-500 max-w-xs mx-auto text-sm leading-relaxed">
                  Try adjusting your search or filters to find the right talent.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {currentFreelancers.map((freelancer) => (
                  <div
                    key={freelancer.id}
                    className="bg-white border border-gray-100 rounded-l p-6 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row gap-6 items-start"
                  >
                    {/* Profile Image */}
                    <div className="relative flex-shrink-0">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                        <img 
                          src={freelancer.profile || "/profileUser.webP"} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <Link to={`/u/${freelancer.name_user}`} className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-lg font-bold text-gray-900 leading-tight">
                              {freelancer.name} {freelancer.last_name}
                            </h2>
                            
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                              <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                              {freelancer.jobTitle || freelancer.specialization || "Expert Freelancer"}
                              <span className="text-gray-300">•</span>
                              {renderRating(freelancer.average_rating)}
                            </p>
                            <p className="text-[11px] text-gray-400">0%</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Link to={`/project/create/${freelancer.name}-${freelancer.last_name}`} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200/50">
                            Invite to Work
                          </Link>
                        </div>
                      </Link>

                      <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 break-words mb-4 italic">
                        {freelancer.bio
                          ? freelancer.bio.length > 120
                            ? freelancer.bio.slice(0, 120) + "..."
                            : freelancer.bio
                          : "This freelancer hasn't provided a bio yet, but they are ready to tackle your projects with professional skill and dedication."}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                         <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3" />
                            Global / Remote
                         </div>
                         <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3" />
                            Contact Verified
                         </div>
                         <div className="flex items-center gap-1.5 ml-auto text-blue-500">
                           <ExternalLink className="w-3 h-3" />
                           View Portfolio
                         </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => handlePageChange(i + 1)}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${currentPage === i + 1
                            ? "bg-gray-900 text-white shadow-lg shadow-gray-200"
                            : "bg-white border border-gray-200 text-gray-600 hover:border-gray-900 hover:text-gray-900"
                          }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Right Side */}
          <aside className="lg:w-80 space-y-6 order-1 lg:order-1">
            
            {/* Search Box */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-gray-400" />
                Find Talent
              </h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name or title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                />
              </div>
            </div>

            {/* Specializations (Multi-select) */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ListFilter className="w-4 h-4 text-gray-400" />
                Specializations
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {uniqueCategories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-3 group cursor-pointer">
                    <div className="relative flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.name)}
                        onChange={() => toggleCategory(cat.name)}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-200 transition-all checked:border-gray-900 checked:bg-gray-900 hover:border-gray-300"
                      />
                      <CheckCircle className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none left-1/2 -translate-x-1/2" />
                    </div>
                    <span className={`text-sm transition-colors ${selectedCategories.includes(cat.name) ? "text-gray-900 font-bold" : "text-gray-500 group-hover:text-gray-700"}`}>
                      {cat.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                Minimum Rating
              </h3>
              <div className="space-y-3">
                {[4, 3, 2, 0].map(rating => (
                  <label key={rating} className="flex items-center gap-3 group cursor-pointer">
                    <div className="relative flex items-center">
                      <input
                        type="radio"
                        name="rating"
                        checked={minRating === rating}
                        onChange={() => setMinRating(rating)}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-full border border-gray-200 transition-all checked:border-gray-900 checked:bg-gray-900 hover:border-gray-300"
                      />
                      <div className="absolute w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 pointer-events-none left-1/2 -translate-x-1/2" />
                    </div>
                    <span className={`text-sm flex items-center gap-1.5 transition-colors ${minRating === rating ? "text-gray-900 font-bold" : "text-gray-500 group-hover:text-gray-700"}`}>
                      {rating === 0 ? "Any Rating" : `${rating}+ Stars`}
                      {rating > 0 && (
                         <div className="flex">
                           {[...Array(rating)].map((_, i) => <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />)}
                         </div>
                      )}
                    </span>
                  </label>
                ))}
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

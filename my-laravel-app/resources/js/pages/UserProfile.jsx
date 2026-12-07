import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/header";
import { CheckCircle, User, Star, StarHalf, Tag, TagIcon, Tags, Clock, Settings, Share2, Share, Send, Plus } from "lucide-react";
// Remove Portfolio import if not needed elsewhere


export default function UserProfile({ state = "profile" }) {
  const { name_user } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile"); // 'profile', 'portfolio', or 'ratings'

  const token = localStorage.getItem("auth_token");
  const [userToken, setUserToken] = useState(null);

  // Rating form state
  const [ratableProjects, setRatableProjects] = useState([]);
  const [alreadyRatedCount, setAlreadyRatedCount] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const emptyCriteria = {
    communication: 0,
    expertise: 0,
    deadline: 0,
    quality: 0,
    professionalism: 0,
    repeat_hire: 0,
  };
  const [criteriaRatings, setCriteriaRatings] = useState(emptyCriteria);
  const [hoverCriteria, setHoverCriteria] = useState(emptyCriteria);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState("");
  const [ratingSuccess, setRatingSuccess] = useState("");

  useEffect(() => {
    if (!token) return;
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
        setUserToken(data.user);
      })
      .catch((error) => {
        console.error("Error fetching user info:", error);
      });
  }, [token]);

  useEffect(() => {
    if (state) setActiveTab(state);
  }, [state]);

  const fetchProfile = useCallback(() => {
    fetch(`http://127.0.0.1:8000/api/users/profile/${name_user}`)
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching profile:", err);
        setLoading(false);
      });
  }, [name_user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const fetchRatableProjects = useCallback(() => {
    if (!token || !user?.id || !userToken?.id || userToken.id === user.id) {
      setRatableProjects([]);
      return;
    }

    fetch(`http://127.0.0.1:8000/api/freelancers/${user.id}/ratable-projects`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          const projects = data.ratable_projects || [];
          setRatableProjects(projects);
          setAlreadyRatedCount(data.already_rated_count || 0);
          setSelectedProjectId(projects.length > 0 ? String(projects[0].id) : "");
        }
      })
      .catch((err) => console.error("Error fetching ratable projects:", err));
  }, [token, user?.id, userToken?.id]);

  useEffect(() => {
    fetchRatableProjects();
  }, [fetchRatableProjects]);

  const computedOverallPreview = (() => {
    const vals = Object.values(criteriaRatings);
    const sum = vals.reduce((acc, v) => acc + v, 0);
    return (sum / 6).toFixed(2);
  })();

  const allCriteriaRated = Object.values(criteriaRatings).every((v) => v >= 1 && v <= 5);

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    setRatingError("");
    setRatingSuccess("");

    if (!selectedProjectId) {
      setRatingError("Please select a completed project to rate.");
      return;
    }
    if (!allCriteriaRated) {
      setRatingError("Please select 1 to 5 stars for all six rating criteria.");
      return;
    }

    setSubmittingRating(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/projects/${selectedProjectId}/rate`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          ratee_id: user.id,
          ...criteriaRatings,
          review_text: reviewComment.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRatingError(data.message || "Failed to submit rating.");
        return;
      }

      setRatingSuccess("Thank you! Your review has been submitted.");
      setCriteriaRatings(emptyCriteria);
      setHoverCriteria(emptyCriteria);
      setReviewComment("");

      // Refresh profile & ratable projects immediately
      fetchProfile();
      fetchRatableProjects();
    } catch (err) {
      setRatingError("An error occurred while submitting your rating.");
    } finally {
      setSubmittingRating(false);
    }
  };

  const ratingCriteria = [
    { key: "communication", label: "Communication" },
    { key: "expertise", label: "Expertise" },
    { key: "deadline", label: "Deadline" },
    { key: "quality", label: "Quality" },
    { key: "professionalism", label: "Professionalism" },
    { key: "repeat_hire", label: "Repeat Hire" },
  ];

  const ratings = user ? user.received_ratings : [];


  const getAverage = (ratings, field) => {
    if (!ratings || ratings.length === 0) return 0;

    const sum = ratings.reduce((acc, rating) => {
      return acc + Number(rating[field] || 0);
    }, 0);

    return (sum / ratings.length).toFixed(1);
  };

  function timeAgo(dateString) {
    const diff = Date.now() - new Date(dateString);

    const sec = Math.floor(diff / 1000);
    const min = Math.floor(sec / 60);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);

    if (day > 0) return `${day} day${day > 1 ? "s" : ""} ago`;
    if (hr > 0) return `${hr} hour${hr > 1 ? "s" : ""} ago`;
    if (min > 0) return `${min} minute${min > 1 ? "s" : ""} ago`;
    return `${sec} second${sec > 1 ? "s" : ""} ago`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)]">
          <h1 className="text-2xl font-bold text-gray-800">User not found</h1>
          <Link to="/" className="mt-4 text-blue-600 hover:underline">Go back home</Link>
        </div>
      </div>
    );
  }

  const skills = user.skills ? (typeof user.skills === 'string' ? JSON.parse(user.skills) : user.skills) : [];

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
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <Header />

      {/* Profile Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-0">
          <div className="flex flex-col items-center">
            <div className="relative group">
              <img
                src={user.profile || "/profileUser.webP"}
                alt={user.name}
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg transition-transform duration-300 group-hover:scale-105"
              />
              {user.verified === 'YES' && (
                <div className="absolute bottom-1 right-1 bg-green-500 text-white rounded-full p-1 border-2 border-white shadow-md" title="Verified">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <h1 className="mt-4 text-2xl font-bold text-gray-900">
              {user.name} {user.last_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-briefcase"></i> {user.jobTitle || user.specialization || "Freelancer"}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-location-dot"></i> {user.location || "Morocco"}
              </span>
            </div>



            {/* Navigation Tabs */}
            <div className="flex items-center justify-between mt-10 border-b border-gray-100 w-full max-w-[92rem]">

              {/* TABS */}
              <div className="flex items-center gap-9">

                {/* PROFILE TAB */}
                <Link to={`/u/${user.name_user}`}
                  // onClick={() => setActiveTab("profile")}
                  className={`py-4 text-sm font-semibold transition-all duration-200 border-b-2 ${activeTab === "profile"
                    ? "border-gray-900 text-gray-900"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                >
                  Personal Profile
                </Link>

                {/* PORTFOLIO TAB */}
                <Link
                  to={`/u/${user.name_user}/portfolio`}
                  className={`py-4 text-sm font-semibold transition-all duration-200 border-b-2 ${activeTab === "portfolio"
                    ? "border-gray-900 text-gray-900"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                >
                  Portfolio
                </Link>

                {/* RATINGS TAB */}
                {(user?.received_ratings?.length > 0 || ratableProjects.length > 0 || user?.typeUser === "freelancer") && (
                  <Link
                    to={`/u/${user.name_user}/ratings`}
                    onClick={() => setActiveTab("ratings")}
                    className={`py-4 text-sm font-semibold transition-all duration-200 border-b-2 flex items-center gap-2 ${activeTab === "ratings"
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-400 hover:text-gray-600"
                      }`}
                  >
                    <span>Ratings</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-600 rounded-full">
                      {user?.received_ratings?.length || 0}
                    </span>
                  </Link>
                )}

              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center gap-3">
                {ratableProjects.length > 0 && activeTab !== "ratings" && (
                  <Link
                    to={`/u/${user.name_user}/ratings`}
                    onClick={() => setActiveTab("ratings")}
                    className="px-4 py-2 text-sm font-semibold bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition flex items-center gap-2 shadow-sm"
                  >
                    <Star className="w-4 h-4 fill-white" /> <span>Rate Freelancer</span>
                  </Link>
                )}
                {user.id === userToken?.id && activeTab !== "portfolio" ? (
                  <Link to={`/account/profile`} className="px-4 py-2 text-sm font-medium bg-gray-800 text-white rounded-lg hover:bg-gray-800 transition flex items-center gap-2">
                    <Settings className="w-4 h-4" /> <span>Edit Profile</span>
                  </Link>
                ) : user.id === userToken?.id && activeTab === "portfolio" ? (
                  <Link to="/portfolio/create" className="px-4 py-2 text-sm font-medium bg-gray-800 text-white rounded-lg hover:bg-gray-800 transition flex items-center gap-2">
                    <Plus className="w-4 h-4" /> <span>Add Work </span>
                  </Link>
                ) : (
                  <button className="px-4 py-2 text-sm font-medium bg-gray-800 text-white rounded-lg hover:bg-gray-800 transition flex items-center gap-2">
                    <Send className="w-4 h-4" /> <span>Invitation to apply</span>
                  </button>
                )}
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Sidebar Stats */}
          {activeTab !== "portfolio" && <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[15px] text-gray-500">Rating</span>
                  <div className="flex items-center gap-1.5">
                    {renderRating(Number(user?.average_rating || 0))}
                    {Number(user?.average_rating || 0) > 0 && (
                      <span className="text-xs font-bold text-gray-700">
                        {Number(user.average_rating).toFixed(1)} ({user?.received_ratings_count || 0})
                      </span>
                    )}
                  </div>
                </div>
                <StatRow label="Projects Completed" value={String(user?.completed_projects_count ?? 0)} />
                <StatRow label="Delivery on Time" value="--" />
                <StatRow label="Re-hire Rate" value="--" />
                <StatRow label="Communication" value="--" />
              </div>
              <div className="mt-8 pt-8 border-t border-gray-50 space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Joined</span>
                  <span className="text-gray-600 font-medium">{new Date(user.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Last Seen</span>
                  <span className="text-gray-600 font-medium">Just now</span>
                </div>
              </div>
            </div>

            {/* Badges / Verifications */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Verifications</h3>
              <div className="space-y-3">
                <VerificationBadge icon="fa-envelope" label="Email Verified" verified={user.verified === "YES" ? true : false} />
                <VerificationBadge icon="fa-phone" label="Phone Verified" verified={false} />
                <VerificationBadge icon="fa-id-card" label="Identity Verified" verified={false} />
              </div>
            </div>
          </div>}

          {/* Tab Content */}
          <div className="lg:col-span-8">
            {activeTab === "profile" ? (
              <div className="space-y-8">
                {/* About Me */}
                <div className="bg-white rounded-2xl  p-8 shadow-sm border border-gray-200 h-[300px]">
                  <h3 className="text-base font-bold text-gray-900 mb-6">About Me</h3>
                  <div className="text-gray-600 leading-relaxed text-sm whitespace-pre-wrap">
                    {user.bio || "No bio available."}
                  </div>
                </div>

                {/* Skills */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                  <h3 className="text-base font-bold text-gray-900 mb-6">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.length > 0 ? (
                      skills.map((skill, idx) => (
                        <span key={idx} className="px-4 py-2 bg-gray-50 text-gray-700 text-xs font-bold rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400 text-sm">No skills added yet.</span>
                    )}
                  </div>
                </div>
              </div>
            ) : activeTab === "portfolio" ? (
              /* Portfolio Tab Content */
              <div className="w-[1600px]">
                <div className="grid grid-cols-4 gap-4">
                  {user.portfolios && user.portfolios.length > 0 ? (
                    user.portfolios.map((work) => (
                      <Link to={`/portfolio/${work.id}`} className="bg-white rounded-l overflow-hidden shadow-sm border border-gray-200 group">
                        <div className="h-40  overflow-hidden relative">
                          <img
                            src={work.image_path ? `http://127.0.0.1:8000/storage/${work.image_path}` : "/placeholder-work.jpg"}
                            alt={work.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <button className="px-6 py-2 bg-white text-gray-900 text-xs font-bold rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                              View Project
                            </button>
                          </div>
                        </div>
                        <div className="p-6">
                          <h4 className="font-bold text-gray-900 text-sm mb-2">{work.title}</h4>
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                            {work.description}
                          </p>
                          <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                              {work.project_date ? new Date(work.project_date).getFullYear() : '2024'}
                            </span>
                            <div className="flex gap-1">
                              {work.skills && work.skills.split(',').slice(0, 2).map((s, i) => (
                                <span key={i} className="px-2 py-0.5 bg-gray-50 text-gray-500 text-[10px] rounded border border-gray-100">
                                  {s.trim()}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="col-span-2 bg-white rounded-2xl p-12 text-center border border-gray-200 border-dashed">
                      <div className="text-gray-300 text-5xl mb-4">
                        <i className="fa-solid fa-folder-open"></i>
                      </div>
                      <p className="text-gray-400 text-sm">No portfolio items added yet.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Rate Freelancer Form (Only for clients with unrated completed projects) */}
                {ratableProjects.length > 0 && (
                  <form onSubmit={handleRatingSubmit} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold text-gray-900">Rate {user.name} {user.last_name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          Share your feedback for your completed project together.
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                        Verified Completed Project
                      </span>
                    </div>

                    {ratingError && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
                        {ratingError}
                      </div>
                    )}
                    {ratingSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-xl">
                        {ratingSuccess}
                      </div>
                    )}

                    {ratableProjects.length > 1 ? (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-2">
                          Select Completed Project
                        </label>
                        <select
                          value={selectedProjectId}
                          onChange={(e) => setSelectedProjectId(e.target.value)}
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
                        >
                          {ratableProjects.map((proj) => (
                            <option key={proj.id} value={proj.id}>
                              {proj.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-gray-600 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100">
                        Project: <span className="text-gray-900 font-bold">{ratableProjects[0].title}</span>
                      </div>
                    )}

                    {/* 6-Criteria 1-5 Star Selectors */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-gray-700">
                          Rate Each Criterion (1–5 Stars) <span className="text-red-500">*</span>
                        </label>
                        <div className="text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
                          Overall Average: <span className="text-amber-600">{computedOverallPreview} / 5.00</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {ratingCriteria.map((criterion) => {
                          const currentVal = criteriaRatings[criterion.key] || 0;
                          const hoverVal = hoverCriteria[criterion.key] || 0;
                          return (
                            <div
                              key={criterion.key}
                              className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100"
                            >
                              <span className="text-sm font-semibold text-gray-800">
                                {criterion.label}
                              </span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => {
                                  const active = star <= (hoverVal || currentVal);
                                  return (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() =>
                                        setCriteriaRatings((prev) => ({ ...prev, [criterion.key]: star }))
                                      }
                                      onMouseEnter={() =>
                                        setHoverCriteria((prev) => ({ ...prev, [criterion.key]: star }))
                                      }
                                      onMouseLeave={() =>
                                        setHoverCriteria((prev) => ({ ...prev, [criterion.key]: 0 }))
                                      }
                                      className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
                                      aria-label={`${criterion.label}: ${star} star${star > 1 ? "s" : ""}`}
                                    >
                                      <Star
                                        className={`w-5 h-5 ${active ? "text-amber-400 fill-amber-400" : "text-gray-300"
                                          }`}
                                      />
                                    </button>
                                  );
                                })}
                                <span className="ml-1.5 w-8 text-right text-xs font-bold text-gray-500">
                                  {currentVal > 0 ? `${currentVal}/5` : "-"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Comment */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        Comment (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Write a brief review about communication, quality, and timeliness..."
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submittingRating}
                        className="px-6 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-black transition disabled:opacity-60"
                      >
                        {submittingRating ? "Submitting..." : "Submit Rating"}
                      </button>
                    </div>
                  </form>
                )}

                {ratableProjects.length === 0 && alreadyRatedCount > 0 && (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-6 py-4 text-xs font-semibold text-emerald-700">
                    You have already rated all completed projects with {user.name}. Complete another project together to submit a new rating.
                  </div>
                )}

                {/* Average Ratings Summary */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-base font-bold text-gray-900">Average Ratings</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Based on {ratings.length} {ratings.length === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                      <span className="text-2xl font-black text-gray-900">
                        {Number(user?.average_rating || 0).toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-400 font-bold">/ 5.0</span>
                      {renderRating(Number(user?.average_rating || 0))}
                    </div>
                  </div>
                  <div className="text-gray-600 leading-relaxed text-sm whitespace-pre-wrap">
                    <div className="space-y-3">
                      {ratingCriteria.map((item) => (
                        <div key={item.key} className="flex justify-between items-center">
                          <span className="text-sm font-medium">{item.label}</span>
                          <span className="font-semibold flex items-center gap-1">
                            {renderRating(Number(getAverage(ratings, item.key)))}
                            <span className="text-[12px]">{getAverage(ratings, item.key)}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* client reviews */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                  <h3 className="text-base font-bold text-gray-900 mb-6">
                    Client Reviews ({ratings.length})
                  </h3>
                  <hr />
                  <div className="flex flex-col gap-2">
                    {ratings.length === 0 ? (
                      <p className="text-sm text-gray-400 py-8 text-center">No reviews yet.</p>
                    ) : (
                      ratings.map((e) => (
                        <div key={e.id} className="mt-4">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`py-1 px-2 rounded text-[10px] text-white ${e.project?.status === "open"
                                    ? "bg-green-500"
                                    : e.project?.status === "completed"
                                      ? "bg-gray-800"
                                      : e.project?.status === "closed"
                                        ? "bg-gray-400"
                                        : e.project?.status === "cancelled"
                                          ? "bg-red-600"
                                          : "bg-gray-400"
                                    }`}
                                >
                                  {e.project?.status}
                                </span>

                                <Link to={`/projects/${e?.project?.id}`} className="text-blue-500 hover:underline font-bold text-[14px]">
                                  {e.project?.title}
                                </Link>
                              </div>

                              <div className="flex items-center gap-1">
                                {renderRating(Number(e.overall_rating || 0))}
                                <span className="text-xs font-bold text-gray-700">
                                  {Number(e.overall_rating || 0).toFixed(1)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 mt-1 font-bold">
                              <span className="flex items-center gap-1 text-[10px]">
                                <Tags className="fill-current stroke-none text-gray-500 w-3 h-3" />
                                {e.project?.skills?.length > 0 && e.project.skills.slice(0, 3).map((sk) => (
                                  <span key={sk.id} className="py-0.5 text-[10px] text-gray-500">{sk.name},</span>
                                ))}
                              </span>
                              <span className="flex items-center gap-2 text-gray-500">
                                <Clock className="text-gray-500 w-3 h-3" />
                                <span className="text-[9px]">{timeAgo(e?.created_at)}</span>
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="mt-6 flex flex-col gap-3">
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Communication <span>{renderRating(Number(e?.communication || 0))}</span></p>
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Expertise <span>{renderRating(Number(e?.expertise || 0))}</span></p>
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Deadline <span>{renderRating(Number(e?.deadline || 0))}</span></p>
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Quality <span>{renderRating(Number(e?.quality || 0))}</span></p>
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Professionalism <span>{renderRating(Number(e?.professionalism || 0))}</span></p>
                              <p className="flex justify-between text-gray-600 text-sm font-medium">Repeat Hire <span>{renderRating(Number(e?.repeat_hire || 0))}</span></p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 mt-6">
                            <div className="flex items-center">
                              <img
                                src={e.rater?.profile || "/profileUser.webP"}
                                alt={e.rater?.name || "Client"}
                                className="w-10 h-10 rounded-full object-cover border-4 border-white shadow-lg"
                              />
                            </div>
                            <div className="flex flex-col text-[11px] text-gray-600 font-bold">
                              <span className="font-bold text-[13px]">
                                {e?.rater?.name} {e?.rater?.last_name ? `${e.rater.last_name.slice(0, 1)}.` : ""}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1"><User className="text-gray w-3 h-3" /><span>{e?.rater?.typeUser}</span></span>
                                <span className="flex items-center gap-1"><Clock className="text-gray-500 w-3 h-3" /><span>{timeAgo(e?.created_at)}</span></span>
                              </div>
                            </div>
                          </div>
                          {e.review_text && (
                            <div className="mt-4 mb-4 ml-6 text-gray-700 text-[13px]">
                              {e.review_text}
                            </div>
                          )}
                          <hr className="mt-4" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value, subValue }) {
  return (
    <div className="flex justify-between items-start">
      <span className="text-sm text-gray-500">{label}</span>
      <div className="text-right">
        <span className="text-sm font-bold text-gray-900 block">{value}</span>
        {subValue && <span className="text-[10px] text-gray-400">{subValue}</span>}
      </div>
    </div>
  );
}

function VerificationBadge({ icon, label, verified }) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-xl border ${verified ? 'bg-green-50/50 border-green-100' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${verified ? 'bg-green-500 text-white shadow-sm' : 'bg-gray-200 text-gray-400'}`}>
          <i className={`fa-solid ${icon} text-xs`}></i>
        </div>
        <span className={`text-xs font-semibold ${verified ? 'text-green-700' : 'text-gray-500'}`}>{label}</span>
      </div>
      {verified && (
        <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      )}
    </div>
  );
}

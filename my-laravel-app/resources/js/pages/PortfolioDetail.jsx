import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "../components/header";
import { 
  User, 
  Calendar, 
  Eye, 
  ThumbsUp, 
  ChevronRight, 
  Paperclip, 
  Edit3, 
  Save, 
  X, 
  Image as ImageIcon, 
  FileText,
  Clock,
  ExternalLink,
  Briefcase
} from "lucide-react";

export default function PortfolioDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  
  const [portfolio, setPortfolio] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [viewsCount, setViewsCount] = useState(0);

  // Edit states
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [editAttachment, setEditAttachment] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchPortfolio();
    if (token) fetchCurrentUser();
  }, [id]);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/portfolio/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.portfolio) {
        setPortfolio(data.portfolio);
        setEditTitle(data.portfolio.title);
        setEditDescription(data.portfolio.description);
        setImagePreview(data.portfolio.image_url);
        setLikesCount(data.portfolio.likes_count);
        setViewsCount(data.portfolio.views_count);
        setIsLiked(data.is_liked);
      }
    } catch (err) {
      console.error("Error fetching portfolio:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCurrentUser(data.user);
    } catch (err) {
      console.error("Error fetching current user:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const formData = new FormData();
    formData.append("title", editTitle);
    formData.append("description", editDescription);
    formData.append("user_id", currentUser.id); // for security check on backend
    if (editImage) formData.append("image", editImage);
    if (editAttachment) formData.append("attachment", editAttachment);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/portfolio/${id}`, {
        method: "POST", // Laravel multipart fix
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setPortfolio(data.portfolio);
        setIsEditMode(false);
        setEditAttachment(null);
        alert("Portfolio updated successfully!");
      }
    } catch (err) {
      console.error("Error saving portfolio:", err);
      alert("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const deleteSavedAttachment = async (attachmentId) => {
    if (!window.confirm("Are you sure you want to permanently delete this attachment?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/portfolio/attachment/${attachmentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setPortfolio({
          ...portfolio,
          attachments: portfolio.attachments.filter(a => a.id !== attachmentId)
        });
      }
    } catch (err) {
      console.error("Error deleting attachment:", err);
    }
  };

  const toggleLike = async () => {
    if (!token) {
      alert("Please login to like this project.");
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/portfolio/${id}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setIsLiked(data.liked);
      setLikesCount(data.likes_count);
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-800">Portfolio not found</h2>
        <Link to="/freelancers" className="mt-4 text-blue-600 hover:underline">Back to Freelancers</Link>
      </div>
    );
  }

  const isOwner = currentUser && currentUser.id === portfolio.user_id;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <Header />
      
      {/* Top Banner / Breadcrumbs */}
      <div className="bg-white border-b border-gray-100 py-6">
        <div className="max-w-[1500px] mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-black transition">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/freelancers" className="hover:text-black transition">Freelancers</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to={`/u/${portfolio.user?.name_user}`} className="hover:text-black transition">{portfolio.user?.name}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-black font-light truncate max-w-[100px]">{portfolio.title}</span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              {isEditMode ? (
                <input 
                  type="text" 
                  value={editTitle} 
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-3xl font-extrabold text-gray-900 bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-2 w-full focus:ring-2 focus:ring-gray-900 focus:outline-none"
                />
              ) : (
                <h1 className="text-1xl md:text-4xl  text-gray-900 leading-tight ">
                  {portfolio.title}
                </h1>
              )}
            </div>
            
            {isOwner && (
              <div className="flex items-center gap-3">
                {isEditMode ? (
                  <>
                    <button 
                      onClick={() => {
                        setIsEditMode(false);
                        setEditAttachment(null);
                      }}
                      className="flex items-center gap-2 px-6 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition"
                    >
                      <X className="w-5 h-5" /> Cancel
                    </button>
                    <button 
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-8 py-3 bg-gray-900 text-white rounded-xl font-bold shadow-xl hover:bg-gray-800 transition disabled:opacity-50"
                    >
                      {saving ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : <Save className="w-5 h-5" />}
                      Save Changes
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsEditMode(true)}
                    className="flex items-center gap-2 px-8 py-3 bg-white border-2 border-gray-900 text-gray-900 rounded-xl font-bold hover:bg-gray-900 hover:text-white transition shadow-lg"
                  >
                    <Edit3 className="w-5 h-5" /> Edit Project
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-4 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* Project Media */}
            <div className="bg-white rounded-lg border border-gray-100  ">
              <div className="overflow-hidden group relative">
                <img
                  src={imagePreview}
                  alt={portfolio.title}
                  className="w-full aspect-video object-cover p-6"
                />
                {isEditMode && (
                  <label className="absolute inset-0  flex flex-col items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer backdrop-blur-sm ">
                    <ImageIcon className="w-12 h-12 mb-2" />
                    <span className="font-bold">Replace Cover Image</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            <div className="bg-white rounded-l p-8 border-b border-gray-100 ">
              
              {isEditMode ? (
                <textarea 
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={10}
                  className="w-full bg-gray-50 border-2 border-gray-200 rounded-2xl p-6 text-gray-700 leading-relaxed focus:ring-2 focus:ring-gray-900 focus:outline-none font-medium"
                />
              ) : (
                <div className="text-gray-600 px-6 leading-relaxed text-lg whitespace-pre-wrap font-medium">
                  {portfolio.description}
                </div>
              )}
            </div>
            </div>

            {/* Description */}

            {/* Attachments */}
            {(portfolio.attachments?.length > 0 || isEditMode) && (
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Paperclip className="w-5 h-5 text-gray-400" />
                    Attached Files
                  </h2>
                  {isEditMode && (
                    <label className="text-sm font-bold text-blue-600 cursor-pointer hover:underline">
                      Upload New File
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => setEditAttachment(e.target.files[0])} 
                      />
                    </label>
                  )}
                </div>
                
                <div className="space-y-4">
                  {/* New Uploading File */}
                  {editAttachment && (
                    <div className="flex items-center justify-between p-5 bg-blue-50 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-blue-900">{editAttachment.name}</p>
                          <p className="text-xs text-blue-500">Ready to upload ({(editAttachment.size / 1024 / 1024).toFixed(2)} MB)</p>
                        </div>
                      </div>
                      <button onClick={() => setEditAttachment(null)} className="text-blue-900 hover:bg-blue-100 p-2 rounded-lg transition">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  )}

                  {/* Saved Attachments */}
                  {portfolio.attachments?.map((attachment) => (
                    <div key={attachment.id} className="relative group">
                      <a 
                        href={`http://127.0.0.1:8000/storage/${attachment.file_path}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center text-white">
                            <Paperclip className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">Attachment: {attachment.file_type?.toUpperCase() || 'FILE'}</p>
                            <p className="text-xs text-gray-400 uppercase tracking-tighter font-black">Click to download</p>
                          </div>
                        </div>
                        <ExternalLink className="w-5 h-5 text-gray-300 group-hover:text-gray-900 transition" />
                      </a>
                      {isEditMode && (
                        <button 
                          onClick={() => deleteSavedAttachment(attachment.id)}
                          className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition"
                          title="Remove attachment permanently"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {isEditMode && !editAttachment && portfolio.attachments?.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-medium">
                      No files attached yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">

            {/* Project Info Card */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm  top-10 flex flex-col">

              <div className="space-y-6">

                {/* Freelancer Info */}
                <div className="  rounded-2xl  flex flex-col gap-4">

                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    freelancer
                  </p>

                  <Link
                    to={`/u/${portfolio.user?.name_user}`}
                    className="text-[14px] font-black flex items-center gap-6 text-gray-800 hover:text-blue-400 transition"
                  >
                    <span className="text-[13px] text-gray-500 font-bold w-32">Name Freelancer :</span>
                    {portfolio.user?.name} {portfolio.user?.last_name.slice(0, 1)}.
                  </Link>

                  <div className="text-[14px] font-black flex items-center gap-6 text-gray-800 hover:text-blue-400 transition">
                    <span className="text-[13px] text-gray-500 font-bold w-32">Likes :</span>
                    {likesCount}
                  </div>

                  <div className="text-[14px] font-black flex items-center gap-6 text-gray-800 hover:text-blue-400 transition">
                    <span className="text-[13px] text-gray-500 font-bold w-32">Viewers :</span>
                    {viewsCount}
                  </div>

                </div>

                {/* Project Dates */}
                <div className="space-y-4">

                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2 text-gray-500 font-bold w-32">
                      <Calendar className="w-4 h-4" />
                      Posted on
                    </div>
                    <span className="text-gray-900 font-black">
                      {new Date(portfolio.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-6  text-sm">
                    <div className="flex items-center w-32 gap-2 text-gray-500 font-bold">
                      <Briefcase className="w-4 h-4" />
                      Date project
                    </div>

                    <span className="font-black uppercase text-[13px]  py-1 rounded-md">
                      {portfolio.project_date}
                    </span>
                  </div>

                </div>

              </div>

              

              {/* Actions (only for non owner) */}
              {!isOwner && (
                <div className="space-y-3">
                  <hr className="border-gray-100 my-6" />

                  <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold shadow-xl hover:bg-gray-800 transition flex items-center justify-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    Hire similar freelancer
                  </button>

                  <button
                    onClick={toggleLike}
                    className={`w-full py-4 border-2 rounded-2xl font-bold transition flex items-center justify-center gap-2
          ${isLiked
                        ? "bg-blue-50 border-blue-100 text-blue-600"
                        : "bg-white border-gray-100 text-gray-900 hover:bg-gray-50"}`}
                  >
                    <ThumbsUp className={`w-5 h-5 ${isLiked ? "fill-blue-600" : ""}`} />
                    {isLiked ? "Liked" : "Like Project"}
                  </button>

                </div>
              )}

            </div>

            {/* Tips Card */}
            {!isOwner && (
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-8 text-white shadow-2xl relative overflow-hidden group">

                <div className="relative z-10">

                  <Clock className="w-8 h-8 text-amber-400 mb-4" />

                  <h3 className="text-xl font-bold mb-2">
                    Need something similar?
                  </h3>

                  <p className="text-gray-400 text-sm leading-relaxed mb-6">
                    Post a project and invite top freelancers to bid on your work. It only takes a few minutes.
                  </p>

                  <Link
                    to="/project/create"
                    className="inline-flex items-center gap-2 text-amber-400 font-bold hover:gap-3 transition-all"
                  >
                    Post a Project
                    <ChevronRight className="w-4 h-4" />
                  </Link>

                </div>

                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition" />

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}

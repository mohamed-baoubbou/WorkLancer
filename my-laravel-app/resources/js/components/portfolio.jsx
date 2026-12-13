import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";



const steps = [
  { num: 1, label: "Account Info", done: true },
  { num: 2, label: "Personal Profile", done: true },
  { num: 3, label: "Portfolio", active: true },
  { num: 4, label: "Admission Test", done: false },
];



import { FileText, Paperclip, X } from "lucide-react";
import {
  fileToDataUrl,
  getRegistrationDraft,
  hasStep2Profile,
  updateRegistrationDraft,
} from "../utils/registrationDraft";

export default function Portfolio({ isStandalone = false, onWorkAdded = null }) {
  const navigate = useNavigate();

  // Current user info loaded from /api/me
  const [user, setUser] = useState(null);

  // List of saved portfolio works
  const [works, setWorks] = useState([]);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectDate, setProjectDate] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [save, setsave] = useState(false);

  // Skills fetched from the database
  const [suggestedSkills, setSuggestedSkills] = useState([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  const fileInputRef = useRef(null);

  // ─── Load authenticated user (standalone) or registration draft ─────────────
  useEffect(() => {
    if (!isStandalone) {
      if (!hasStep2Profile()) {
        navigate("/register");
        return;
      }
      const draft = getRegistrationDraft();
      if (draft.typeUser === "client") {
        navigate("/register/tell-us-about");
        return;
      }
      setUser({ id: "draft", ...draft });
      setWorks(draft.portfolios || []);
    } else {
      const token = localStorage.getItem("auth_token");
      if (!token) { navigate("/login"); return; }

      fetch("http://127.0.0.1:8000/api/me", {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      })
        .then((res) => res.json().then((data) => { if (!res.ok) throw data; return data; }))
        .then((data) => {
          setUser(data.user);
        })
        .catch(() => navigate("/login"));
    }

    // Fetch skills from the database
    fetch("http://127.0.0.1:8000/api/skills")
      .then((res) => res.json())
      .then((data) => setSuggestedSkills(data.skills || []))
      .catch((err) => console.error("Failed to load skills:", err));
  }, [navigate, isStandalone]);

  // ─── Load existing portfolio works once user is known (standalone only) ───
  useEffect(() => {
    if (!isStandalone || !user?.id || user.id === "draft") return;

    fetch(`http://127.0.0.1:8000/api/portfolio?user_id=${user.id}`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => res.json())
      .then((data) => {
        const fetched = data.portfolios || [];
        setWorks(fetched);
      })
      .catch((err) => console.error("Failed to load portfolio:", err));
  }, [user, isStandalone]);

  // ─── Handle image file selection ──────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: null }));
  };

  // ─── Skills tag helpers ───────────────────────────────────────────────────
  const addSkill = (skill) => {
    const s = skill.trim();
    if (!s || selectedSkills.includes(s)) return;
    setSelectedSkills((prev) => [...prev, s]);
    setSkillInput("");
  };

  const removeSkill = (skill) =>
    setSelectedSkills((prev) => prev.filter((s) => s !== skill));

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); addSkill(skillInput); }
  };

  // ─── Validate form ────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = "Title is required.";
    if (!description.trim()) newErrors.description = "Description is required.";
    if (!imageFile) newErrors.image = "Please select an image.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ─── Submit new work ──────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSuccessMsg("");

    if (!isStandalone) {
      try {
        const imageData = await fileToDataUrl(imageFile);
        const attachmentData = attachmentFile ? await fileToDataUrl(attachmentFile) : null;

        const newWork = {
          id: Date.now(),
          title: title.trim(),
          description: description.trim(),
          project_date: projectDate || null,
          skills: selectedSkills.length > 0 ? selectedSkills.join(",") : "",
          image_data: imageData,
          image_url: imageData,
          attachment_data: attachmentData,
          attachment_name: attachmentFile ? attachmentFile.name : null,
        };

        const updatedWorks = [newWork, ...works];
        setWorks(updatedWorks);
        updateRegistrationDraft({ portfolios: updatedWorks });

        setTitle("");
        setDescription("");
        setProjectDate("");
        setSelectedSkills([]);
        setSkillInput("");
        setImageFile(null);
        setImagePreview(null);
        setAttachmentFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setSuccessMsg("Work added! You can add more or continue to the Admission Test.");
      } catch (err) {
        setErrors({ submit: err?.message || "Failed to process portfolio files." });
      } finally {
        setLoading(false);
      }
      return;
    }

    // Standalone mode: Use FormData so the image is sent as multipart/form-data
    const formData = new FormData();
    formData.append("user_id", user.id);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("image", imageFile);
    if (projectDate) formData.append("project_date", projectDate);
    if (selectedSkills.length > 0) formData.append("skills", selectedSkills.join(","));
    if (attachmentFile) formData.append("attachment", attachmentFile);

    fetch("http://127.0.0.1:8000/api/portfolio", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    })
      .then((res) => res.json().then((data) => { if (!res.ok) throw data; return data; }))
      .then((data) => {
        const newWork = { ...data.portfolio, image_url: data.image_url };
        const updatedWorks = [newWork, ...works];
        setWorks(updatedWorks);

        setTitle("");
        setDescription("");
        setProjectDate("");
        setSelectedSkills([]);
        setSkillInput("");
        setImageFile(null);
        setImagePreview(null);
        setAttachmentFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        navigate(`/u/${user.name_user}/portfolio`);
      })
      .catch((error) => {
        console.error("Upload error:", error);
        setErrors({ submit: error?.message || "Failed to save work." });
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className={`min-h-screen ${isStandalone ? "bg-transparent" : "bg-gray-100 pb-20"}`}>
      {/* Registration Header */}
      {!isStandalone && (
        <div className="bg-white border-b border-gray-200 py-5 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-700 tracking-tight">
            Complete Account Information
          </h1>
        </div>
      )}

      <div className={`mx-auto ${isStandalone ? "max-w-none" : "max-w-2xl px-4 py-10"}`}>
        {/* Registration Stepper */}
        {!isStandalone && (
          <div className="relative flex items-start justify-between mb-10 px-4">
            <div className="absolute top-4 right-8 left-8 h-px bg-gray-300 z-0" />

            {steps.map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center gap-2 flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-200
                    ${step.done
                      ? "bg-gray-700 border-gray-700 text-white"
                      : step.active
                        ? "bg-white border-gray-700 text-gray-700 shadow-md ring-4 ring-gray-200"
                        : "bg-white border-gray-300 text-gray-400"
                    }`}
                >
                  {step.done ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.num
                  )}
                </div>
                <span
                  className={`text-xs font-medium text-center leading-tight
                    ${step.done || step.active ? "text-gray-700" : "text-gray-400"}`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Main Form Card */}
        <div className={`bg-white ${isStandalone ? "rounded-none" : "rounded-2xl border border-gray-200 shadow-sm"} px-8 py-8 mb-8`}>
          {!isStandalone && <h2 className="text-base font-bold text-gray-700 mb-6">Add a Portfolio Work</h2>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: null })); }}
                placeholder="e.g. E-commerce Website Design"
                className={`w-full px-4 py-3 rounded-xl border text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 transition
                  ${errors.title ? "border-red-400 focus:ring-red-300" : "border-gray-300 focus:ring-gray-400 focus:border-transparent"}`}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: null })); }}
                rows={4}
                placeholder="Describe the work, tools used, your role..."
                className={`w-full px-4 py-3 rounded-xl border text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 transition resize-none
                  ${errors.description ? "border-red-400 focus:ring-red-300" : "border-gray-300 focus:ring-gray-400 focus:border-transparent"}`}
              />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>

            {/* Date row */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Project Date
              </label>
              <input
                type="date"
                value={projectDate}
                onChange={(e) => setProjectDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
              />
              <p className="text-xs text-gray-400 mt-1">When was this project completed?</p>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Skills Used
              </label>

              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-700 text-white text-[10px] font-bold rounded-full"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:text-gray-300 transition text-white leading-none text-sm"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill and press Enter..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
              />

              {/* Suggested Skills */}
              <div className="mt-4 bg-gray-50 rounded-2xl border border-gray-100 p-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Suggested Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestedSkills.slice(0, 15).map((skill) => {
                    const added = selectedSkills.includes(skill.name);
                    return (
                      <button
                        type="button"
                        key={skill.id}
                        onClick={() => addSkill(skill.name)}
                        disabled={added}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all duration-150
                          ${added
                            ? "bg-gray-100 border-gray-100 text-gray-300 cursor-default"
                            : "bg-white border-gray-200 text-gray-600 hover:bg-gray-800 hover:text-white hover:border-gray-800 cursor-pointer"
                          }`}
                      >
                        + {skill.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Project Image <span className="text-red-500">*</span>
              </label>

              <div
                onClick={() => fileInputRef.current?.click()}
                className={`relative cursor-pointer rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden transition-all duration-200
                  ${errors.image ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50 hover:border-gray-400 hover:bg-gray-100"}
                  ${imagePreview ? "h-64" : "h-40"}`}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400 gap-3 px-4 text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100">
                       <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-700 block">Click to upload image</span>
                      <span className="text-[10px] font-medium">PNG, JPG, WEBP — max 5 MB</span>
                    </div>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
            </div>

            {/* Attachment Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Attached Files
              </label>

              {attachmentFile ? (
                <div className="flex items-center justify-between p-4 bg-gray-900 rounded-2xl text-white shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold truncate max-w-[200px]">
                        {attachmentFile.name}
                      </p>
                      <p className="text-[10px] text-gray-400 font-medium">
                        {(attachmentFile.size / 1024 / 1024).toFixed(2)} MB • Ready
                      </p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setAttachmentFile(null)}
                    className="p-2 hover:bg-white/10 rounded-xl transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="relative group">
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => setAttachmentFile(e.target.files[0])}
                  />
                  <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-200 group-hover:border-gray-800 transition-all duration-200 group-hover:shadow-md">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
                      <Paperclip className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-700">Click to attach files</p>
                      <p className="text-[10px] text-gray-400">PDF, DOC, ZIP — max 10MB</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Submit error */}
            {errors.submit && (
              <p className="text-red-500 text-sm bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                {errors.submit}
              </p>
            )}

            {/* Success message */}
            {successMsg && (
              <p className="text-green-600 text-sm bg-green-50 border border-green-100 rounded-xl px-4 py-3 font-medium">
                ✅ {successMsg}
              </p>
            )}

            {/* Buttons */}
            <div className="flex justify-between items-center pt-4">
              <button
                type="button"
                onClick={() => isStandalone ? navigate(-1) : navigate("/register/profile")}
                className="text-sm font-bold text-gray-400 hover:text-gray-900 transition"
              >
                {isStandalone ? "Cancel" : "← Back"}
              </button>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-10 py-3.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-black active:scale-95 transition-all duration-200 shadow-xl shadow-gray-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      <span>Saving...</span>
                    </div>
                  ) : "Save Project"}
                </button>
                {!isStandalone && works.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate("/register/admission")}
                    className="px-10 py-3.5 border-2 border-gray-900 text-gray-900 text-sm font-bold rounded-xl hover:bg-gray-50 active:scale-95 transition-all duration-200"
                  >
                    Next →
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Saved Works Grid (Registration Only) */}
        {!isStandalone && works.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
                Your Works
                <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-[10px] font-bold rounded-full">{works.length}</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate("/register/admission")}
                className="px-6 py-2.5 bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Continue to Admission Test →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {works.map((work) => (
                <div
                  key={work.id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden group hover:shadow-md transition-all duration-200"
                >
                  <div className="h-48 bg-gray-100 overflow-hidden relative">
                    <img
                      src={work.image_url}
                      alt={work.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-gray-900 text-sm mb-2">{work.title}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4">
                      {work.description}
                    </p>
                    <div className="flex flex-col gap-2">
                      {work.project_date && (
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          📅 {new Date(work.project_date).toLocaleDateString("en-US", { year: "numeric", month: "short" })}
                        </p>
                      )}
                      {work.skills && (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {work.skills.split(",").map((s) => (
                            <span key={s} className="px-2 py-1 bg-gray-50 text-gray-500 text-[9px] font-bold rounded border border-gray-100">
                              {s.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isStandalone && works.length === 0 && (
          <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-200 border-dashed">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
               <Paperclip className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-sm font-medium">No works added yet.</p>
            <p className="text-xs mt-1">Fill in the form above to build your portfolio.</p>
          </div>
        )}
      </div>
    </div>
  );
}
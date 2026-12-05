import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/header";
import { socket } from "../socket";

export default function CreateProject() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [allSkills, setAllSkills] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const skillRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) { navigate("/login"); return; }
    fetch("http://127.0.0.1:8000/api/me", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    })
      .then((r) => r.json().then((d) => { if (!r.ok) throw d; return d; }))
      .then((d) => setUser(d.user))
      .catch(() => navigate("/login"));
  }, [navigate]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/skills", { headers: { Accept: "application/json" } })
      .then((r) => r.json())
      .then((d) => setAllSkills(d.skills || []))
      .catch((e) => console.error("Failed to load skills:", e));
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (skillRef.current && !skillRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);


  useEffect(() => {
    if (!user) return;

    // connect user to socket room
    socket.emit("join_user", user.id);

    // listen for real-time events
    socket.on("project_created", (data) => {
      console.log("🔥 Real-time project event:", data);
    });

    return () => {
      socket.off("project_created");
    };
  }, [user]);

  

  const filteredSkills = allSkills
    .filter((s) => !selectedSkills.find((sel) => sel.id === s.id))
    .filter((s) => s.name.toLowerCase().includes(skillSearch.toLowerCase()))
    .slice(0, 10);

  const addSkill = (skill) => {
    if (!selectedSkills.find((s) => s.id === skill.id)) {
      setSelectedSkills([...selectedSkills, skill]);
    }
    setSkillSearch("");
  };

  const removeSkill = (id) => setSelectedSkills(selectedSkills.filter((s) => s.id !== id));

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = "Project title is required.";
    if (!description.trim()) e.description = "Project description is required.";
    else if (description.trim().length < 25) e.description = "Description must be at least 25 characters.";
    if (budgetMin && budgetMax && Number(budgetMin) > Number(budgetMax)) e.budget = "Minimum budget cannot exceed maximum.";
    if (selectedSkills.length === 0) e.skills = "Please select at least one skill.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e, status = "submitted") => {
    if (e) e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSuccess("");
    const token = localStorage.getItem("auth_token");
    fetch("http://127.0.0.1:8000/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        budget_min: budgetMin || null,
        budget_max: budgetMax || null,
        duration_days: durationDays || null,
        deadline: deadline || null,
        skills: selectedSkills.map((s) => s.id),
        status: status,
      }),
    })
      .then((r) => r.json().then((d) => { if (!r.ok) throw d; return d; }))
      .then(() => {
        navigate("/projects/mine");
        setSuccess(status === "draft" ? "Project saved as draft!" : "Project published successfully!");
        setTitle(""); setDescription(""); setBudgetMin(""); setBudgetMax("");
        setDurationDays(""); setDeadline(""); setSelectedSkills([]);
      })
      .catch((err) => {
        console.error(err);
        setErrors({ submit: err?.message || "Failed to create project." });
      })
      .finally(() => setLoading(false));

    socket.emit("project_created", {
      user_id: user?.id,
      title: title.trim(),
    });
  };

  const inputCls = (field) =>
    `w-full px-4 py-3 rounded-lg  border text-sm text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 transition ${errors[field] ? "border-red-500/60" : "border-gray-700/60"}`;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header />
      <div className="max-w-[92rem] mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <span className="hover:text-black cursor-pointer" onClick={() => navigate("/")}>Home</span>
          <span>/</span>
          <span className="hover:text-black cursor-pointer">Projects</span>
          <span>/</span>
          <span className="text-black">Create Project</span>
        </div>
        <h1 className="text-3xl font-extrabold text-black mb-8">Create a New Project</h1>

        <div className="flex gap-8 items-start">
          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 space-y-6">
            {/* Title */}
            <div className="rounded-2xl">
              <label className="block text-sm font-semibold text-black mb-2">
                Project Title <span className="text-red-400">*</span>
              </label>
              <input type="text" value={title} onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: null })); }}
                placeholder="e.g. Build an E-commerce Website" className={inputCls("title")} />
              <p className="text-xs text-gray-500 mt-2">Choose a clear, descriptive title for your project.</p>
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
            </div>

            {/* Description */}
            <div className=" rounded-2xl  p-6">
              <label className="block text-sm font-semibold text-black mb-2">
                Project Description <span className="text-red-400">*</span>
              </label>
              <textarea value={description} onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: null })); }}
                rows={6} placeholder="Describe your project requirements, goals, and deliverables..."
                className={`${inputCls("description")} resize-none leading-relaxed`} />
              <p className="text-xs text-gray-500 mt-2">Be as specific as possible to attract the right freelancers.</p>
              {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description}</p>}
            </div>

            {/* Skills */}
            <div className=" rounded-2xl  p-6">
              <label className="block text-sm font-semibold text-black mb-2">
                Required Skills <span className="text-red-400">*</span>
              </label>

              {/* Selected skills chips */}
              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedSkills.map((skill) => (
                    <span key={skill.id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-800/90 text-white text-xs font-medium rounded-full ">
                      {skill.name}
                      <button type="button" onClick={() => removeSkill(skill.id)}
                        className="hover:text-red-300 transition text-gray-400 text-sm leading-none">×</button>
                    </span>
                  ))}
                </div>
              )}

              {/* Search input */}
              <div ref={skillRef} className="relative">
                <input type="text" value={skillSearch}
                  onChange={(e) => { setSkillSearch(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Search and select skills..."
                  className={inputCls("skills")} />

                {/* Suggestions dropdown */}
                {showSuggestions && filteredSkills.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white  rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                    {filteredSkills.map((skill) => (
                      <button key={skill.id} type="button" onClick={() => addSkill(skill)}
                    className="w-full text-left px-4 py-2.5 text-sm text-black hover:bg-gray-800/90 hover:text-black transition flex items-center justify-between">
                        <span>{skill.name}</span>
                        {skill.category && <span className="text-xs text-gray-500">{skill.category.name}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">Select skills relevant to your project to find the best match.</p>
              {errors.skills && <p className="text-red-400 text-xs mt-1">{errors.skills}</p>}
            </div>

            {/* Budget */}
            <div className=" rounded-2xl border  p-6">
              <label className="block text-sm font-semibold text-black mb-2">Expected Budget</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Minimum ($)</label>
                  <input type="number" min="0" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="25" className={inputCls("budget")} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Maximum ($)</label>
                  <input type="number" min="0" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="250" className={inputCls("budget")} />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Set a budget range to help freelancers estimate the scope.</p>
              {errors.budget && <p className="text-red-400 text-xs mt-1">{errors.budget}</p>}
            </div>

            {/* Duration + Deadline */}
            <div className=" rounded-2xl border  p-6">
              <label className="block text-sm font-semibold text-black mb-2">Timeline</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Duration (days)</label>
                  <input type="number" min="1" value={durationDays} onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="30" className={inputCls("")} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Deadline</label>
                  <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)}
                    className={inputCls("")} />
                </div>
              </div>
            </div>

            {/* Messages */}
            {errors.submit && (
              <div className="flex items-center gap-3 bg-red-900/30 border border-red-800/50 rounded-xl px-5 py-3">
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <p className="text-sm text-red-300 font-medium">{errors.submit}</p>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-3 bg-emerald-900/30 border border-emerald-800/50 rounded-xl px-5 py-3">
                <svg className="w-5 h-5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-sm text-emerald-300 font-medium">{success}</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button type="button" onClick={(e) => handleSubmit(e, "draft")} disabled={loading}
                className="px-9 py-3 text-sm font-semibold text-gray-400 border  rounded-xl hover:bg-gray-500 hover:text-gray-200 transition disabled:opacity-50">
                {loading ? "Saving..." : "Draft"}
              </button>
              <button type="submit" disabled={loading}
                className="px-10 py-3 text-sm font-bold text-white bg-gray-900/90 rounded-xl hover:bg-gray-700/90 active:scale-[0.98] transition shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? "Publishing..." : "Publish Project"}
              </button>
            </div>
          </form>

          {/* Sidebar Tips */}
          <aside className="hidden lg:block w-80 shrink-0  top-28 space-y-6">
            <div className=" rounded-2xl  p-6">
              <h3 className="text-sm font-bold text-black mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Tips for a Great Project
              </h3>
              <ul className="space-y-3 text-xs text-gray-900 leading-relaxed">
                <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span>Write a clear, specific title that summarizes the work needed.</li>
                <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span>Provide detailed requirements so freelancers know exactly what to deliver.</li>
                <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span>Select relevant skills to attract qualified professionals.</li>
                <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span>Set a realistic budget range based on project complexity.</li>
                <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span>Include a deadline to help freelancers plan their schedules.</li>
              </ul>
            </div>

            <div className=" rounded-2xl   p-6">
              <h3 className="text-sm font-bold text-black mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                What Happens Next?
              </h3>
              <ul className="space-y-3 text-xs text-gray-400 leading-relaxed">
                <li className="flex gap-2"><span className="text-emerald-400 mt-0.5">1.</span>Your project will be published and visible to freelancers.</li>
                <li className="flex gap-2"><span className="text-emerald-400 mt-0.5">2.</span>Freelancers will submit proposals and offers.</li>
                <li className="flex gap-2"><span className="text-emerald-400 mt-0.5">3.</span>Review offers and choose the best freelancer for your project.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
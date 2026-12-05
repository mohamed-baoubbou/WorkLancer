import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";


export default function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [info, setInfo] = useState("");
  const [specialization, setSpecialization] = useState(location.state?.specialization || "");
  const [jobTitle, setJobTitle] = useState(location.state?.jobTitle || "");
  const [bio, setBio] = useState(location.state?.bio || "");
  const [skillInput, setSkillInput] = useState("");
  const [selectedSkills, setSelectedSkills] = useState(location.state?.skills || []);
  const [errors, setErrors] = useState({});

  // Data fetched from the database
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [categories, setCategories] = useState([]);

  const addSkill = (skill) => {
    if (!skill) return;

    setSelectedSkills((prevSkills) => {
      if (prevSkills.includes(skill)) return prevSkills;
      return [...prevSkills, skill];
    });
  };

  const removeSkill = (skill) =>
    setSelectedSkills(selectedSkills.filter((s) => s !== skill));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      addSkill(skillInput.trim());
      setSkillInput("");
    }
  };

  // ─── Load authenticated user + skills + categories from the database ──────
  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      navigate("/login");
      return;
    }

    // Fetch user info, skills, and categories in parallel
    Promise.all([
      fetch("http://127.0.0.1:8000/api/me", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      }).then((res) => res.json().then((data) => { if (!res.ok) throw data; return data; })),
      fetch("http://127.0.0.1:8000/api/skills").then((res) => res.json()),
      fetch("http://127.0.0.1:8000/api/categories").then((res) => res.json()),
    ])
      .then(([userData, skillsData, categoriesData]) => {
        setInfo(userData.user);
        setSuggestedSkills(skillsData.skills || []);
        setCategories(categoriesData.categories || []);
        console.log(categoriesData.categories);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
        navigate("/login");
      });
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault();

    let newErrors = {};

    if (!jobTitle.trim()) {
      newErrors.jobTitle = "Job title is required";
    }

    if (!specialization) {
      newErrors.specialization = "Specialization is required";
    }

    if (!bio.trim()) {
      newErrors.bio = "Bio is required";
    }

    if (selectedSkills.length === 0) {
      newErrors.skills = "Add at least one skill";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const formData = {
        jobTitle,
        specialization,
        bio,
        skills: selectedSkills,
        id: info.id,
      };

      console.log(formData);
      fetch("http://127.0.0.1:8000/api/register3", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(formData),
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
          console.log(data);

          const intent = sessionStorage.getItem("freelancer_intent") === "true";
          const finalTypeUser = intent ? "freelancer" : (location.state?.accountType || info.typeUser);
          if (finalTypeUser === "client") {
            navigate(`/register/tell-us-about`);
          } else {
            navigate(`/register/portfolio`);
          }
        })
        .catch((error) => {
          console.error("Registration error:", error);
          const message = error?.message || JSON.stringify(error);
          alert("Error d'inscription \n" + message);
        });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="min-h-screen bg-gray-100 font-sans"
    >
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 py-5 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-700 tracking-tight">
          Complete Account Information
        </h1>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="relative flex items-start justify-between mb-10 px-4">
          <div className="absolute top-4 right-8 left-8 h-px bg-gray-300 z-0" />

          {[
            { num: 1, label: "Account Data", done: true },
            { num: 2, label: "Personal Profile", active: true },
            ...(info.typeUser === "client"
              ? [{ num: 3, label: "Tell Us About", done: false }]
              : [
                { num: 3, label: "Portfolio", done: false },
                { num: 4, label: "Admission Test", done: false },
              ]),
          ].map((step) => (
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

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-8">

          {/* Row: Job Title + Specialization */}
          <div className="grid grid-cols-2 gap-5 mb-6">
            {/* Job Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Civil Engineer"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
              />
              <p className="text-xs text-gray-400 mt-1.5">Enter your job title</p>
              {errors.jobTitle && (
                <p className="text-red-500 text-xs mt-1">{errors.jobTitle}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Specialization <span className="text-red-500">*</span>
              </label>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition cursor-pointer"
              >
                <option value="">Choose your field</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1.5">Choose your field of work</p>
              {errors.specialization && (
                <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Bio <span className="text-red-500">*</span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={6}
              placeholder="Write a brief bio about yourself, your experience and expertise..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition resize-none leading-relaxed"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Add a bio to introduce yourself, your education, experiences and skills
            </p>
            {errors.bio && (
              <p className="text-red-500 text-xs mt-1">{errors.bio}</p>
            )}
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Skills <span className="text-red-500">*</span>
            </label>

            {/* Selected chips */}
            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-700 text-white text-xs font-medium rounded-full"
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
              onKeyDown={handleKeyDown}
              placeholder="Type a skill and press Enter..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
            />
            <p className="text-xs text-gray-400 mt-1.5">Add your skills and specializations</p>

            {/* Suggested Skills */}
            <div className="mt-4 bg-gray-50 rounded-xl border border-gray-200 p-4">
              <p className="text-xs font-bold text-gray-600 mb-3 uppercase tracking-wide">
                Suggested Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedSkills.slice(0,30).map((skill) => {
                  const added = selectedSkills.includes(skill.name);
                  return (
                    <button
                      type="button"
                      key={skill.id}
                      onClick={() => addSkill(skill.name)}
                      disabled={added}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150
                        ${added
                          ? "bg-gray-200 border-gray-200 text-gray-400 cursor-default"
                          : "bg-white border-gray-300 text-gray-600 hover:bg-gray-700 hover:text-white hover:border-gray-700 cursor-pointer"
                        }`}
                    >
                      + {skill.name}
                    </button>
                  );
                })}
                {errors.skills && (
                  <p className="text-red-500 text-xs mt-1">{errors.skills}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Next Button */}
        <div className="mt-6 flex justify-start">
          <button className="px-8 py-2.5 bg-gray-700 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 active:scale-95 transition-all duration-150 shadow-sm">
            Next →
          </button>
        </div>
      </div>
    </form>
  );
}
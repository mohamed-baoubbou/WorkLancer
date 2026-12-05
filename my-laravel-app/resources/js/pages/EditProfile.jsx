import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/header";
import NotificationList from "../components/NotificationList";
import { User, Shield, Bell, MoreHorizontal, CheckCircle, Circle, Clock, XCircle, CreditCard } from "lucide-react";

export default function EditProfile() {
  const token = localStorage.getItem("auth_token");
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentTab, setCurrentTab] = useState("profile");

  // Form State (Professional)
  const [accountType, setAccountType] = useState("freelancer");
  const [jobTitle, setJobTitle] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [bio, setBio] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState("");

  // Client Projects State
  // Client Projects State
  const [clientProjects, setClientProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);

  // Client Settings State
  const [hideProfilePicture, setHideProfilePicture] = useState(false);
  const [hideProfile, setHideProfile] = useState(false);

  // Form State (Personal / Privacy)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [gender, setGender] = useState("");
  const [birthday, setBirthday] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);

  // Notifications Tab State
  const [profileNotifs, setProfileNotifs] = useState([]);
  const [profileNotifFilter, setProfileNotifFilter] = useState("all");
  const [profileNotifPage, setProfileNotifPage] = useState(1);
  const [profileNotifHasMore, setProfileNotifHasMore] = useState(false);
  const [profileNotifTotal, setProfileNotifTotal] = useState(0);
  const [profileNotifUnread, setProfileNotifUnread] = useState(0);
  const [profileNotifsLoading, setProfileNotifsLoading] = useState(false);
  const [profileNotifsLoadingMore, setProfileNotifsLoadingMore] = useState(false);

  const fetchProfileNotifications = useCallback(async (page = 1, filter = profileNotifFilter, append = false) => {
    if (!token) return;
    if (append) setProfileNotifsLoadingMore(true);
    else setProfileNotifsLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/notifications?per_page=15&page=${page}&filter=${filter}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        const items = data.notifications || [];
        setProfileNotifs(prev => (append ? [...prev, ...items] : items));
        console.log( items);
        setProfileNotifPage(data.pagination?.current_page || page);
        setProfileNotifHasMore(Boolean(data.pagination?.has_more));
        setProfileNotifTotal(data.pagination?.total ?? items.length);
        setProfileNotifUnread(data.unread_count ?? 0);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setProfileNotifsLoading(false);
      setProfileNotifsLoadingMore(false);
    }
  }, [token, profileNotifFilter]);

  useEffect(() => {
    if (currentTab === "notifications" && token) {
      fetchProfileNotifications(1, profileNotifFilter, false);
    }
  }, [currentTab, profileNotifFilter, token, fetchProfileNotifications]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    // Fetch user
    fetch("http://127.0.0.1:8000/api/me", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const u = data.user;
        setUser(u);
        setAccountType(u.typeUser || "freelancer");
        setJobTitle(u.jobTitle || "");
        setSpecialization(u.specialization || "");
        setBio(u.bio || "");
        setHideProfilePicture(!!u.hide_profile_picture);
        setHideProfile(!!u.hide_profile);

        // Personal Info
        setFirstName(u.name || "");
        setLastName(u.last_name || "");
        setCountry(u.country || "");
        setGender(u.gender || "");
        setBirthday(u.birthday ? u.birthday.substring(0, 10) : "");
        setPhoneNumber(u.phone_number || "");
        setProfileImagePreview(u.profile || null);
        
        let userSkills = [];
        try {
          userSkills = typeof u.skills === "string" ? JSON.parse(u.skills) : u.skills || [];
        } catch (e) {}
        
        if (Array.isArray(userSkills)) {
          // Temporarily map string skills to object shape if needed
          setSelectedSkills(userSkills.map((s, i) => (typeof s === "string" ? { id: `temp-${i}`, name: s } : s)));
        }

        // If user is client, fetch projects
        if (u.typeUser === "client") {
          setProjectsLoading(true);
          fetch(`http://127.0.0.1:8000/api/project/mine/${u.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          })
            .then((r) => r.json())
            .then((res) => {
              setClientProjects(res.projects || []);
              setProjectsLoading(false);
            })
            .catch((e) => {
              console.error("Error fetching projects:", e);
              setProjectsLoading(false);
            });
        }

        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching user info:", error);
        setLoading(false);
      });

    // Fetch Skills
    fetch("http://127.0.0.1:8000/api/skills", {
      headers: { Accept: "application/json" },
    })
      .then((r) => r.json())
      .then((d) => setAllSkills(d.skills || []))
      .catch((e) => console.log(e));
  }, [token, navigate]);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    
    // If the user was a client and wants to become a freelancer
    const isClientToFreelancer = user?.typeUser === "client" && accountType === "freelancer";

    if (isClientToFreelancer) {
      // Set a temporary state so the onboarding flow knows this user is trying to become a freelancer
      sessionStorage.setItem("freelancer_intent", "true");

      // Navigate to the freelancer registration form pre-filled with the current values
      navigate("/register/profile", {
        state: {
          accountType: "freelancer",
          jobTitle,
          specialization,
          bio,
          skills: selectedSkills.map(s => s.name || s)
        }
      });
      return;
    }

    // Normal profile update
    const fd = new FormData();
    fd.append("id", user.id);
    fd.append("jobTitle", jobTitle);
    fd.append("specialization", specialization);
    fd.append("bio", bio);
    fd.append("typeUser", accountType);
    fd.append("hide_profile_picture", hideProfilePicture ? 1 : 0);
    fd.append("hide_profile", hideProfile ? 1 : 0);
    fd.append("name", firstName);
    fd.append("last_name", lastName);

    if (profileImage) {
      fd.append("profile_image", profileImage);
    }

    // Skills handling
    const skillNames = selectedSkills.map(s => s.name || s);
    skillNames.forEach((s, index) => {
      fd.append(`skills[${index}]`, s);
    });

    fetch("http://127.0.0.1:8000/api/register3", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      body: fd,
    })
      .then((response) => {
        if (!response.ok) throw response;
        return response.json();
      })
      .then((data) => {
        setSaving(false);
        setUser(data.user || { ...user, name: firstName, last_name: lastName, bio });
        alert("Profile updated successfully!");
      })
      .catch((error) => {
        console.error("Error updating profile:", error);
        setSaving(false);
        alert("Failed to update profile.");
      });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handlePersonalSave = (e) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData();
    formData.append("name", firstName);
    formData.append("last_name", lastName);
    formData.append("country", country);
    formData.append("gender", gender);
    formData.append("birthday", birthday);
    formData.append("phone_number", phoneNumber);
    
    if (profileImage) {
      formData.append("profile_image", profileImage);
    }

    fetch("http://127.0.0.1:8000/api/update-personal", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      body: formData,
    })
      .then((response) => {
        if (!response.ok) throw response;
        return response.json();
      })
      .then((data) => {
        setSaving(false);
        setUser(data.user);
        alert("Personal information updated successfully!");
      })
      .catch((error) => {
        console.error("Error updating personal info:", error);
        setSaving(false);
        alert("Failed to update personal information.");
      });
  };

  const removeSkill = (id) => {
    setSelectedSkills(selectedSkills.filter((s) => s.id !== id));
  };

  const addSkill = (skill) => {
    if (!selectedSkills.find((s) => s.id === skill.id)) {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const inputCls = "w-full px-4 py-3 rounded-lg border border-gray-200 text-sm text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 transition";
  const labelCls = "block text-sm font-bold text-gray-900 mb-2";

  // Suggested skills mock logic (skills from DB not already selected)
  const suggestedSkills = allSkills.filter((s) => !selectedSkills.find((sel) => sel.id === s.id)).slice(0, 15);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 font-sans">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <Header />

      <div className="max-w-[1600px] mx-auto px-4 mt-8">
        {/* Breadcrumb & Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/" className="hover:text-black transition">Home</Link>
            <span>/</span>
            <span className="text-gray-500">Settings</span>
            <span>/</span>
            <span className="text-black font-medium">Profile</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">Profile Settings</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            {/* Navigation Menu - Only for Freelancers */}
            {user?.typeUser === "freelancer" && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Settings</h3>
                </div>
                <div className="flex flex-col">
                  <button 
                    type="button" 
                    onClick={() => setCurrentTab("profile")} 
                    className={`flex items-center gap-3 px-5 py-4 border-l-4 font-bold transition w-full text-left ${currentTab === "profile" ? "bg-gray-50 border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}
                  >
                    <User className="w-5 h-5" />
                    Profile
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setCurrentTab("privacy")} 
                    className={`flex items-center gap-3 px-5 py-4 border-l-4 font-bold transition w-full text-left ${currentTab === "privacy" ? "bg-gray-50 border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}
                  >
                    <Shield className="w-5 h-5" />
                    Privacy / Personal Info
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentTab("notifications")}
                    className={`flex items-center gap-3 px-5 py-4 border-l-4 font-bold transition w-full text-left ${currentTab === "notifications" ? "bg-gray-50 border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}
                  >
                    <Bell className="w-5 h-5" />
                    Notifications
                  </button>
                  <Link to="#" className="flex items-center gap-3 px-5 py-4 border-l-4 border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition font-bold">
                    <CreditCard className="w-5 h-5" />
                    Membership
                  </Link>
                  <Link to="#" className="flex items-center gap-3 px-5 py-4 border-l-4 border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition">
                    <MoreHorizontal className="w-5 h-5" />
                    More
                  </Link>
                </div>
              </div>
            )}

            {/* Dynamic Role-Based UI */}
            {user?.typeUser === "client" ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <div className="p-5 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900">Projects Overview</h3>
                </div>
                <div className="p-5">
                  {projectsLoading ? (
                    <div className="flex justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-900"></div>
                    </div>
                  ) : clientProjects.length === 0 ? (
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-4">You haven't posted any projects yet.</p>
                      <Link to="/project/create" className="w-full inline-block px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-gray-800 transition">
                        Create your first project
                      </Link>
                    </div>
                  ) : clientProjects.some(p => p.status === 'open' || p.status === 'completed' || p.status === 'closed') ? (
                    <div className="flex items-center gap-3 text-sm font-medium text-green-600 bg-green-50 p-3 rounded-xl border border-green-100">
                      <CheckCircle className="w-5 h-5" />
                      <span>Projects Active/Approved</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 text-sm font-medium text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-100">
                      <Clock className="w-5 h-5 shrink-0 mt-0.5" />
                      <span className="leading-snug">Projects pending admin review</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <div className="p-5 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900">Account Completion Steps</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-3 text-sm font-medium text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span>Complete your profile</span>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Verifications</h4>
                    <div className="space-y-3">
                      <VerificationBadge 
                        icon="fa-envelope" 
                        label="Email Verified" 
                        state={user?.email_verified_at ? 'verified' : 'not_verified'} 
                      />
                      <VerificationBadge 
                        icon="fa-phone" 
                        label="Phone Verified" 
                        state="not_verified" 
                      />
                      <VerificationBadge 
                        icon="fa-id-card" 
                        label="Identity Verified" 
                        state={user?.verified === 'YES' ? 'verified' : (user?.verified === 'PENDING' ? 'pending' : 'not_verified')} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Form Area */}
          <div className="lg:col-span-9">
            {user?.typeUser === "client" ? (
              /* Simplified Client Form */
              <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Client Settings</h2>
                </div>

                {/* Account Type - Still needed to switch roles */}
                <div>
                  <label className={labelCls}>Account Type <span className="text-red-500">*</span></label>
                  <div className="space-y-3 mt-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="accountType" 
                        value="client" 
                        checked={accountType === "client"} 
                        onChange={() => setAccountType("client")}
                        className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
                      />
                      <span className="text-sm font-medium text-gray-900 group-hover:text-black">
                        Project Owner <span className="text-gray-400 font-normal ml-1">(I am looking for freelancers to execute projects)</span>
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="accountType" 
                        value="freelancer" 
                        checked={accountType === "freelancer"} 
                        onChange={() => setAccountType("freelancer")}
                        className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
                      />
                      <span className="text-sm font-medium text-gray-900 group-hover:text-black">
                        Freelancer <span className="text-gray-400 font-normal ml-1">(I am looking for projects to execute)</span>
                      </span>
                    </label>
                  </div>
                </div>

                <hr className="border-gray-100" />

                {/* Profile Image Section */}
                <div>
                  <label className={labelCls}>Profile Picture</label>
                  <div className="flex items-center gap-6 mt-2">
                    <div className="relative group">
                      <img 
                        src={profileImagePreview || "/profileUser.webP"} 
                        alt="Profile Preview" 
                        className="w-24 h-24 rounded-full object-cover border-4 border-gray-50 shadow-sm"
                      />
                      <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">
                        <span className="text-xs font-bold">Change</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                      </label>
                    </div>
                    <div className="text-sm text-gray-500">
                      <p>Click the avatar to upload a new one.</p>
                      <p className="text-xs mt-1">Maximum upload size is <strong>5 MB</strong>.</p>
                    </div>
                  </div>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={labelCls}>First Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. John" 
                      className={inputCls} 
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Last Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Doe" 
                      className={inputCls} 
                      required
                    />
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className={labelCls}>Bio / Description</label>
                  <textarea 
                    value={bio} 
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    className={inputCls}
                    placeholder="Tell us about yourself or your company..."
                  />
                </div>

                <hr className="border-gray-100" />

                {/* Privacy Options from Design */}
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="pt-1">
                      <input 
                        type="checkbox" 
                        id="hide_profile_picture" 
                        checked={hideProfilePicture} 
                        onChange={(e) => setHideProfilePicture(e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="hide_profile_picture" className="text-sm font-bold text-gray-900 block mb-1">
                        Hide Profile Picture
                      </label>
                      <p className="text-sm text-gray-500">Hide your profile picture from freelancers you have hired.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="pt-1">
                      <input 
                        type="checkbox" 
                        id="hide_profile" 
                        checked={hideProfile} 
                        onChange={(e) => setHideProfile(e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="hide_profile" className="text-sm font-bold text-gray-900 block mb-1">
                        Hide Personal Profile
                      </label>
                      <p className="text-sm text-gray-500">Hide your profile from freelancers who were not hired by you.</p>
                    </div>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-6 border-t border-gray-100 flex justify-end">
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="px-10 py-3 text-sm font-bold text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition shadow-lg disabled:opacity-70 flex items-center gap-2"
                  >
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            ) : currentTab === "profile" ? (
              /* Full Freelancer Form (Tabs-based) */
              <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-8">
              
              {/* Account Type */}
              <div>
                <label className={labelCls}>Account Type <span className="text-red-500">*</span></label>
                <div className="space-y-3 mt-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="accountType" 
                      value="client" 
                      checked={accountType === "client"} 
                      onChange={() => setAccountType("client")}
                      className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
                    />
                    <span className="text-sm font-medium text-gray-900 group-hover:text-black">
                      Project Owner <span className="text-gray-400 font-normal ml-1">(I am looking for freelancers to execute projects)</span>
                    </span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="accountType" 
                      value="freelancer" 
                      checked={accountType === "freelancer"} 
                      onChange={() => setAccountType("freelancer")}
                      className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
                    />
                    <span className="text-sm font-medium text-gray-900 group-hover:text-black">
                      Freelancer <span className="text-gray-400 font-normal ml-1">(I am looking for projects to execute)</span>
                    </span>
                  </label>
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Specialization & Job Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Specialization <span className="text-red-500">*</span></label>
                  <select 
                    value={specialization} 
                    onChange={(e) => setSpecialization(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select your field</option>
                    <option value="Programming, Web & App Development">Programming, Web & App Development</option>
                    <option value="Design & Creative">Design & Creative</option>
                    <option value="Writing & Translation">Writing & Translation</option>
                    <option value="Marketing & Sales">Marketing & Sales</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Job Title <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={jobTitle} 
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. MERN Stack Developer" 
                    className={inputCls} 
                  />
                  <p className="text-xs text-gray-400 mt-2">Enter a clear professional title</p>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className={labelCls}>Bio / Description</label>
                <div className="relative">
                  <textarea 
                    value={bio} 
                    onChange={(e) => setBio(e.target.value)}
                    rows={6} 
                    placeholder={"Hello, I am " + (user?.name || "a professional") + "...\n\nDescribe your experience and services."}
                    className={`${inputCls} resize-none leading-relaxed bg-gray-50`} 
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">Add a brief description identifying yourself, your experience, and skills.</p>
              </div>

              <hr className="border-gray-100" />

              {/* Skills Area */}
              <div>
                <label className={labelCls}>Skills</label>
                
                {/* Selected Skills */}
                <div className="flex flex-wrap gap-2 mb-4 p-4 border border-gray-200 rounded-xl bg-gray-50 min-h-[60px] items-center">
                  {selectedSkills.length > 0 ? (
                    selectedSkills.map((skill) => (
                      <span key={skill.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg">
                        {skill.name}
                        <button type="button" onClick={() => removeSkill(skill.id)} className="hover:text-red-300 transition text-gray-400 text-sm leading-none ml-1">×</button>
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">No skills added yet.</span>
                  )}
                </div>

                {/* Skill Search Input */}
                <input 
                  type="text" 
                  placeholder="Type to search and add skills..." 
                  className={inputCls}
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && skillSearch.trim()) {
                      e.preventDefault();
                      addSkill({ id: `custom-${Date.now()}`, name: skillSearch.trim() });
                      setSkillSearch("");
                    }
                  }}
                />
                <p className="text-xs text-gray-400 mt-2 mb-6">Add your skills to show clients your expertise.</p>

                {/* Suggested Skills */}
                {suggestedSkills.length > 0 && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Suggested Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {suggestedSkills.map((skill) => (
                        <button 
                          key={skill.id} 
                          type="button" 
                          onClick={() => addSkill(skill)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 hover:border-gray-400 hover:text-black text-xs font-medium rounded-lg transition"
                        >
                          <span className="text-gray-400 font-bold">+</span> {skill.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Action */}
              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button 
                  type="submit" 
                  disabled={saving}
                  className="px-10 py-3 text-sm font-bold text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition shadow-lg disabled:opacity-70 flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>

              </form>
            ) : currentTab === "notifications" ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      Notifications
                      {profileNotifTotal > 0 && (
                        <span className="px-2.5 py-0.5 text-xs font-bold bg-gray-100 text-gray-700 rounded-full">
                          {profileNotifTotal}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      View all your system, project, contract, and message notifications.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setProfileNotifFilter("all")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          profileNotifFilter === "all" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfileNotifFilter("unread")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          profileNotifFilter === "unread" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        Unread
                      </button>
                    </div>

                    {profileNotifUnread > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await fetch("http://127.0.0.1:8000/api/notifications/mark-as-read", {
                              method: "POST",
                              headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
                            });
                            if (res.ok) {
                              const now = new Date().toISOString();
                              setProfileNotifs(prev => prev.map(n => ({ ...n, read_at: n.read_at || now })));
                              setProfileNotifUnread(0);
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="px-3.5 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                </div>

                <NotificationList
                  notifications={profileNotifs}
                  loading={profileNotifsLoading}
                  loadingMore={profileNotifsLoadingMore}
                  hasMore={profileNotifHasMore}
                  onLoadMore={() => fetchProfileNotifications(profileNotifPage + 1, profileNotifFilter, true)}
                  onMarkAsRead={async (notif) => {
                    try {
                      const res = await fetch(`http://127.0.0.1:8000/api/notifications/${notif.id}/read`, {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
                      });
                      if (res.ok) {
                        const now = new Date().toISOString();
                        setProfileNotifs(prev => prev.map(n => (n.id === notif.id ? { ...n, read_at: now } : n)));
                        setProfileNotifUnread(prev => Math.max(0, prev - 1));
                      }
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  maxHeightClass="max-h-[650px]"
                  emptyMessage={profileNotifFilter === "unread" ? "No unread notifications" : "No notifications found"}
                />
              </div>
            ) : (
              <form onSubmit={handlePersonalSave} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-8">
                {/* Profile Image Section */}
                <div>
                  <label className={labelCls}>Profile Picture</label>
                  <div className="flex items-center gap-6 mt-2">
                    <div className="relative group">
                      <img 
                        src={profileImagePreview || "/profileUser.webP"} 
                        alt="Profile Preview" 
                        className="w-24 h-24 rounded-full object-cover border-4 border-gray-50 shadow-sm"
                      />
                      <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">
                        <span className="text-xs font-bold">Change</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                      </label>
                    </div>
                    <div className="text-sm text-gray-500">
                      <p>Upload a new avatar. Larger image will be resized automatically.</p>
                      <p className="text-xs mt-1">Maximum upload size is <strong>5 MB</strong>.</p>
                    </div>
                  </div>
                </div>

                <hr className="border-gray-100" />

                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={labelCls}>First Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. John" 
                      className={inputCls} 
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Last Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Doe" 
                      className={inputCls} 
                      required
                    />
                  </div>
                </div>

                {/* Country & Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={labelCls}>Country</label>
                    <input 
                      type="text" 
                      value={country} 
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. Morocco" 
                      className={inputCls} 
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number</label>
                    <input 
                      type="tel" 
                      value={phoneNumber} 
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="e.g. +212 600 000 000" 
                      className={inputCls} 
                    />
                  </div>
                </div>

                {/* Gender & Birthday */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={labelCls}>Gender</label>
                    <select 
                      value={gender} 
                      onChange={(e) => setGender(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Birthday</label>
                    <input 
                      type="date" 
                      value={birthday} 
                      onChange={(e) => setBirthday(e.target.value)}
                      className={inputCls} 
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="px-10 py-3 text-sm font-bold text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition shadow-lg disabled:opacity-70 flex items-center gap-2"
                  >
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function VerificationBadge({ icon, label, state }) {
  let bgColor, borderColor, textColor, iconColor, statusIcon;

  if (state === 'verified') {
    bgColor = 'bg-green-50/50';
    borderColor = 'border-green-100';
    textColor = 'text-green-700';
    iconColor = 'bg-green-500 text-white shadow-sm';
    statusIcon = (
      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    );
  } else if (state === 'pending') {
    bgColor = 'bg-amber-50/50';
    borderColor = 'border-amber-100';
    textColor = 'text-amber-700';
    iconColor = 'bg-amber-500 text-white shadow-sm';
    statusIcon = <Clock className="w-4 h-4 text-amber-500" />;
  } else {
    // not_verified
    bgColor = 'bg-gray-50';
    borderColor = 'border-gray-100';
    textColor = 'text-gray-500';
    iconColor = 'bg-gray-200 text-gray-400';
    statusIcon = <XCircle className="w-4 h-4 text-red-400" />;
  }

  return (
    <div className={`flex items-center justify-between p-3 rounded-xl border ${bgColor} ${borderColor}`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${iconColor}`}>
          <i className={`fa-solid ${icon} text-xs`}></i>
        </div>
        <span className={`text-xs font-semibold ${textColor}`}>{label}</span>
      </div>
      {statusIcon}
    </div>
  );
}
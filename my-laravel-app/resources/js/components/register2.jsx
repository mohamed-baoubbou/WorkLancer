import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRegistrationDraft, hasStep1, updateRegistrationDraft } from "../utils/registrationDraft";

const API = "http://127.0.0.1:8000/api";

export default function Register2() {
  const draft = getRegistrationDraft();
  const [accountType, setAccountType] = useState(draft.typeUser || "freelancer");
  const [userName, setUsername] = useState(draft.name_user || "");
  const [info] = useState({
    name: draft.name || "",
    lastname: draft.lastname || "",
    email: draft.email || "",
  });
  const [step1Ready, setStep1Ready] = useState(false);
  const [nameUsers, setnameUsers] = useState([]);
  const [isChecked, setIsChecked] = useState(Boolean(draft.termsAccepted));
  const [resultchecked, setresultchecked] = useState(true);
  const [result, setresult] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!hasStep1()) {
      navigate("/register");
      return;
    }
    setStep1Ready(true);
  }, [navigate]);

  useEffect(() => {
    fetch(`${API}/users`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.users) {
          setnameUsers(data.users.map((e) => e.name_user).filter(Boolean));
        }
      })
      .catch((err) => console.log(err));
  }, []);

  const handleclick = async (e) => {
    e.preventDefault();
    setError(null);

    if (!hasStep1()) {
      navigate("/register");
      return;
    }

    const normalizedUsername = userName.trim().toLowerCase();
    if (nameUsers.includes(normalizedUsername) || !normalizedUsername.includes("_")) {
      setresult(false);
      return;
    }
    if (!isChecked) {
      setresultchecked(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/register/check-username`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name_user: normalizedUsername }),
      });

      const data = await res.json();
      if (!res.ok) throw data;

      updateRegistrationDraft({
        typeUser: accountType,
        name_user: normalizedUsername,
        termsAccepted: true,
      });

      navigate("/register/profile", { state: { accountType } });
    } catch (err) {
      const firstFieldError = err?.errors ? Object.values(err.errors)[0]?.[0] : null;
      setError(
        firstFieldError ||
          err?.message ||
          "Please check your username and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const usernameInvalid = (nameUsers.includes(userName) || !userName.includes("_")) && userName !== "";

  if (!step1Ready) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 py-5 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-700 tracking-tight">
          Complete Account Information
        </h1>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Stepper */}
        <div className="relative flex items-start justify-between mb-10 px-4">
          <div className="absolute top-4 right-8 left-8 h-px bg-gray-300 z-0" />
          {[
            { num: 1, label: "Account Info", active: true, done: false },
            { num: 2, label: "Personal Profile", done: false },
            ...(accountType === "client"
              ? [{ num: 3, label: "Tell Us About", done: false }]
              : [
                { num: 3, label: "Portfolio", done: false },
                { num: 4, label: "Admission Test", done: false },
              ]),
          ].map((step) => (
            <div key={step.num} className="relative z-10 flex flex-col items-center gap-2 flex-1">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-200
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
                ) : step.num}
              </div>
              <span className={`text-xs font-medium text-center leading-tight
                ${step.done || step.active ? "text-gray-700" : "text-gray-400"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-8">

          {/* Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gray-200 border-2 border-gray-300 mb-3 flex items-center justify-center overflow-hidden">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-gray-700">
              {info.name} {info.lastname}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Hello, {info.name}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleclick}>
            {/* Username */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Username <span className="text-red-500">*</span>
              </label>
              <div className="flex">
                <span className="px-3 py-2.5 bg-gray-50 border border-r-0 border-gray-300 rounded-l-lg text-xs text-gray-500 whitespace-nowrap flex items-center">
                  workLancer.com/u/
                </span>
                <input
                  type="text"
                  required
                  placeholder="your_username"
                  value={userName}
                  onChange={(e) => { setUsername(e.target.value); setresult(true); }}
                  className={`flex-1 px-3 py-2.5 rounded-r-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition border
                    ${usernameInvalid || !result
                      ? "border-red-400 focus:ring-red-300"
                      : "border-gray-300 focus:ring-gray-400 focus:border-transparent"
                    }`}
                />
              </div>
              <p className={`text-xs mt-1.5 ${!result || usernameInvalid ? "text-red-500" : "text-gray-400"}`}>
                {usernameInvalid
                  ? nameUsers.includes(userName)
                    ? "This username is already taken."
                    : "Username must contain an underscore (_)."
                  : "Username must be unique and cannot be changed later."}
              </p>
            </div>

            {/* Account Type */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Account Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-4">
                {/* Freelancer */}
                <div
                  onClick={() => setAccountType("freelancer")}
                  className={`cursor-pointer border-2 rounded-xl p-5 text-center transition-all duration-150
                    ${accountType === "freelancer"
                      ? "border-gray-700 bg-gray-700 text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                >
                  <svg className="mx-auto mb-3 w-16 h-16" viewBox="0 0 64 64" fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    stroke={accountType === "freelancer" ? "white" : "#374151"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 18a12 12 0 0 1 24 0" />
                    <path d="M20 18h24" /><path d="M32 6v12" />
                    <path d="M24 8c2 4 2 6 2 10" /><path d="M40 8c-2 4-2 6-2 10" />
                    <path d="M22 18v6a10 10 0 0 0 20 0v-6" />
                    <path d="M14 48c2-10 12-14 18-14s16 4 18 14" />
                    <circle cx="46" cy="42" r="4" />
                    <path d="M46 36v2" /><path d="M46 46v2" />
                    <path d="M40 42h2" /><path d="M50 42h2" />
                    <path d="M42.5 38.5l1.5 1.5" /><path d="M48 44l1.5 1.5" />
                    <path d="M49.5 38.5L48 40" /><path d="M44 44l-1.5 1.5" />
                  </svg>
                  <h3 className="font-semibold text-sm">Freelancer</h3>
                  <p className={`text-xs mt-1 ${accountType === "freelancer" ? "text-gray-300" : "text-gray-400"}`}>
                    Find projects to work on
                  </p>
                </div>

                {/* Client */}
                <div
                  onClick={() => setAccountType("client")}
                  className={`cursor-pointer border-2 rounded-xl p-5 text-center transition-all duration-150
                    ${accountType === "client"
                      ? "border-gray-700 bg-gray-700 text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"
                    className="w-16 h-16 mx-auto mb-3" fill="none"
                    stroke={accountType === "client" ? "white" : "#374151"}
                    strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="20" y="60" width="10" height="20" rx="5" />
                    <rect x="155" y="60" width="10" height="20" rx="5" />
                    <path d="M45 75 L80 65 L95 80" />
                    <path d="M155 75 L120 65 L105 80" />
                    <path d="M95 80 L105 80 L120 95 L110 105 L95 95 L80 105 L70 95 Z" />
                    <line x1="80" y1="105" x2="95" y2="95" />
                    <line x1="85" y1="110" x2="100" y2="100" />
                    <line x1="90" y1="115" x2="105" y2="105" />
                    <line x1="100" y1="20" x2="100" y2="40" />
                    <line x1="70" y1="30" x2="80" y2="45" />
                    <line x1="130" y1="30" x2="120" y2="45" />
                  </svg>
                  <h3 className="font-semibold text-sm">Client</h3>
                  <p className={`text-xs mt-1 ${accountType === "client" ? "text-gray-300" : "text-gray-400"}`}>
                    Hire freelancers for projects
                  </p>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-center gap-2.5 mb-6">
              <input
                type="checkbox"
                id="terms"
                className="accent-gray-700 w-4 h-4 cursor-pointer"
                checked={isChecked}
                onChange={(e) => { setIsChecked(e.target.checked); setresultchecked(true); }}
              />
              <label htmlFor="terms" className={`text-sm cursor-pointer ${!resultchecked ? "text-red-500" : "text-gray-600"}`}>
                I agree to the{" "}
                <span className="underline text-gray-700 font-medium">Terms of Service</span>
                {" "}and{" "}
                <span className="underline text-gray-700 font-medium">Privacy Policy</span>
              </label>
            </div>

            {/* Button */}
            <div className="flex justify-start">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-2.5 bg-gray-700 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 active:scale-95 transition-all duration-150 shadow-sm disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Next →"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  clearRegistrationDraft,
  getRegistrationDraft,
  hasStep2Profile,
  updateRegistrationDraft,
} from "../utils/registrationDraft";

export default function TellUsAbout() {
  const navigate = useNavigate();
  const draft = getRegistrationDraft();
  const [selectedOption, setSelectedOption] = useState(draft.tell_us_about || null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!hasStep2Profile()) {
      navigate("/register");
      return;
    }
    const current = getRegistrationDraft();
    if (current.typeUser !== "client") {
      navigate("/register/portfolio");
    }
  }, [navigate]);

  const options = [
    {
      id: "search",
      label: "Search Engine",
      description: "Google, Bing, or other search engines",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      ),
    },
    {
      id: "products",
      label: "Our Products",
      description: "You've used one of our other platforms",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H22.24m-11.14 0c0-1.22-.51-2.32-1.32-3.12V17.02c.48-.69.76-1.51.76-2.39 0-2.28-1.58-4.13-3.53-4.13s-3.53 1.85-3.53 4.13c0 .88.28 1.7.76 2.39v.86c-.81.8-1.32 1.9-1.32 3.12m0 0h11.14" />
        </svg>
      ),
    },
    {
      id: "social",
      label: "Social Media",
      description: "LinkedIn, Twitter, or Facebook",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
    },
    {
      id: "newsletter",
      label: "Newsletter",
      description: "From our weekly email updates",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
      ),
    },
    {
      id: "article",
      label: "Online Article",
      description: "A blog post or news coverage",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
        </svg>
      ),
    },
    {
      id: "other",
      label: "Other",
      description: "Any other source not listed",
      icon: (
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM18.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!selectedOption || submitting || completed) return;

    setSubmitting(true);
    setSubmitError(null);
    updateRegistrationDraft({ tell_us_about: selectedOption });

    const fullDraft = getRegistrationDraft();
    const payload = {
      name: fullDraft.name,
      lastname: fullDraft.lastname,
      email: fullDraft.email,
      password: fullDraft.password,
      name_user: fullDraft.name_user,
      typeUser: "client",
      jobTitle: fullDraft.jobTitle,
      specialization: fullDraft.specialization,
      bio: fullDraft.bio,
      skills: fullDraft.skills,
      tell_us_about: selectedOption,
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/register/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw data;

      clearRegistrationDraft();
      localStorage.removeItem("auth_token");
      setCompleted(true);
    } catch (err) {
      const firstFieldError = err?.errors ? Object.values(err.errors)[0]?.[0] : null;
      setSubmitError(firstFieldError || err?.message || "Failed to complete registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { num: 1, label: "Account Info", done: true },
    { num: 2, label: "Personal Profile", done: true },
    { num: 3, label: "Tell Us About You", active: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 py-5 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-700 tracking-tight">
          Complete Your Registration
        </h1>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Stepper */}
        <div className="relative flex items-start justify-between mb-12 px-12">
          <div className="absolute top-4 right-16 left-16 h-px bg-gray-300 z-0" />
          {steps.map((step) => (
            <div key={step.num} className="relative z-10 flex flex-col items-center gap-3 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300
                ${step.done
                  ? "bg-gray-700 border-gray-700 text-white shadow-md"
                  : step.active
                    ? "bg-white border-gray-700 text-gray-700 shadow-lg ring-4 ring-gray-100 scale-110"
                    : "bg-white border-gray-300 text-gray-400"
                }`}
              >
                {step.done ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : step.num}
              </div>
              <span className={`text-xs font-semibold text-center uppercase tracking-wider
                ${step.done || step.active ? "text-gray-800" : "text-gray-400"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
            How did you hear about WorkLancer?
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            We'd love to know how you found us. It helps us improve our reach and support our community better.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {options.map((option) => (
            <div
              key={option.id}
              onClick={() => setSelectedOption(option.id)}
              className={`group cursor-pointer rounded-2xl p-8 border-2 transition-all duration-300 flex flex-col items-center text-center
                ${selectedOption === option.id
                  ? "border-gray-700 bg-white shadow-2xl scale-[1.02] ring-1 ring-gray-700"
                  : "border-gray-100 bg-white hover:border-gray-300 hover:shadow-xl hover:scale-[1.01]"
                }`}
            >
              <div className={`mb-6 p-4 rounded-2xl transition-colors duration-300
                ${selectedOption === option.id ? "bg-gray-700 text-white" : "bg-gray-50 text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600"}`}>
                {option.icon}
              </div>
              <h3 className={`text-lg font-bold mb-2 transition-colors duration-300
                ${selectedOption === option.id ? "text-gray-900" : "text-gray-700 group-hover:text-gray-900"}`}>
                {option.label}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {option.description}
              </p>
            </div>
          ))}
        </div>

        {completed ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900">Registration Submitted</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Your client profile is complete and currently <span className="font-bold text-amber-700">pending admin verification</span>. You will be able to sign in once an administrator approves your account.
            </p>
            <Link
              to="/login"
              className="inline-block px-8 py-3.5 bg-gray-800 text-white text-sm font-bold rounded-xl hover:bg-gray-900 transition shadow-md"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
        <>
        {submitError && (
          <div className="max-w-lg mx-auto mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl text-center">
            {submitError}
          </div>
        )}

        {/* Submit */}
        <div className="flex justify-center">
          <button
            onClick={handleSubmit}
            disabled={!selectedOption || submitting}
            className={`group flex items-center gap-2 px-12 py-4 rounded-xl text-lg font-bold transition-all duration-300 shadow-xl
              ${selectedOption && !submitting
                ? "bg-gray-800 text-white hover:bg-gray-900 hover:-translate-y-1 active:translate-y-0"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
          >
            {submitting ? "Submitting Registration..." : "Complete Registration"}
            <svg className={`w-5 h-5 transition-transform duration-300 ${selectedOption ? "group-hover:translate-x-1" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}

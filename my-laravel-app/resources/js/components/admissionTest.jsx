import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  clearRegistrationDraft,
  getRegistrationDraft,
  hasPortfolioStep,
} from "../utils/registrationDraft";

const QUESTIONS = [
  {
    id: 1,
    question: "A client asks you to deliver work very quickly for a price much lower than your usual rate. What is the best response?",
    options: [
      "Explain your standard rate, justify the value of your work, and negotiate a fair price or timeline",
      "Accept immediately to secure the project before another freelancer takes it",
      "Refuse the project aggressively and tell the client their budget is unrealistic",
      "Accept the project and later reduce the quality of the work to match the low price"
    ],
  },
  {
    id: 2,
    question: "What is the most professional way to start working with a new client on a project?",
    options: [
      "Clarify requirements, agree on deliverables, timeline, and payment terms before starting",
      "Start working immediately to impress the client with your speed",
      "Wait for the client to explain everything later during the project",
      "Copy the structure of a previous project without asking questions"
    ],
  },
  {
    id: 3,
    question: "A client leaves you a negative review even though you believe the work was delivered correctly. What should you do?",
    options: [
      "Respond professionally, ask for clarification, and try to learn from the feedback",
      "Argue publicly with the client to prove they are wrong",
      "Ignore the review completely and block the client",
      "Create another account to avoid the negative review"
    ],
  },
  {
    id: 4,
    question: "How should a freelancer estimate the price of a project?",
    options: [
      "Analyze the scope, complexity, time required, and expertise needed before setting a price",
      "Charge the same fixed price for every project",
      "Set the lowest possible price to beat competitors",
      "Choose a random price depending on the client"
    ],
  },
  {
    id: 5,
    question: "What is the most important factor for maintaining long-term success as a freelancer?",
    options: [
      "Consistent quality, clear communication, and reliability with clients",
      "Taking as many projects as possible regardless of workload",
      "Working only on short projects to avoid commitment",
      "Copying other freelancers' work to save time"
    ],
  }
];

// Index of the correct option for each question (0-based)
// All questions are written so option index 0 is the correct answer
const CORRECT_ANSWERS = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
};


export default function Admission() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false); // true only when ALL correct & saved
  const [score, setscore] = useState(0);
  const [error, setError] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [checked, setChecked] = useState(false); // true after a failed attempt

  useEffect(() => {
    if (!hasPortfolioStep()) {
      navigate("/register");
      return;
    }
    const draft = getRegistrationDraft();
    if (draft.typeUser === "client") {
      navigate("/register/tell-us-about");
    }
  }, [navigate]);

  const handleSelect = (qId, optIndex) => {
    setAnswers((prev) => ({ ...prev, [qId]: optIndex }));
    setError(false);
    setSubmitError(null);
    // Clear checked state when user changes an answer so red goes away until next submit
    setChecked(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || submitted) return;

    if (Object.keys(answers).length < QUESTIONS.length) {
      setError(true);
      return;
    }

    // Calculate score — ALL must be correct to pass
    let correct = 0;
    QUESTIONS.forEach((q) => {
      if (answers[q.id] === CORRECT_ANSWERS[q.id]) correct++;
    });
    setscore(correct);
    setChecked(true); // show red highlights

    if (correct !== QUESTIONS.length) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const draft = getRegistrationDraft();
    const payload = {
      name: draft.name,
      lastname: draft.lastname,
      email: draft.email,
      password: draft.password,
      name_user: draft.name_user,
      typeUser: "freelancer",
      jobTitle: draft.jobTitle,
      specialization: draft.specialization,
      bio: draft.bio,
      skills: draft.skills,
      portfolios: (draft.portfolios || []).map((p) => ({
        title: p.title,
        description: p.description,
        project_date: p.project_date || null,
        skills: p.skills || "",
        image_data: p.image_data,
        attachment_data: p.attachment_data || null,
        attachment_name: p.attachment_name || null,
      })),
      admission_answers: answers,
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
      setSubmitted(true);
    } catch (err) {
      const firstFieldError = err?.errors ? Object.values(err.errors)[0]?.[0] : null;
      setSubmitError(firstFieldError || err?.message || "Failed to complete registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const allAnswered = Object.keys(answers).length === QUESTIONS.length;

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 py-5 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-700 tracking-tight">
          Complete Account Information
        </h1>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {!submitted ? <div className="relative flex items-start justify-between mb-10 px-4">
          <div className="absolute top-4 right-8 left-8 h-px bg-gray-300 z-0" />
          {[
            { num: 1, label: "Account Data", done: true },
            { num: 2, label: "Personal Profile", done: true },
            { num: 3, label: "Portfolio", done: true },
            { num: 4, label: "Admission Test", active: true },
          ].map((step) => (
            <div key={step.num} className="relative z-10 flex flex-col items-center gap-2 flex-1">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-200
                ${step.done
                  ? "bg-gray-700 border-gray-700 text-white"
                  : step.active
                    ? "bg-white border-gray-700 text-gray-700 shadow-md ring-4 ring-gray-200"
                    : "bg-white border-gray-300 text-gray-400"
                }`}>
                {step.done
                  ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  : step.num}
              </div>
              <span className={`text-xs font-medium text-center leading-tight
                ${step.done || step.active ? "text-gray-700" : "text-gray-400"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>:""}

        {submitted ? (
          <div className="space-y-4">
            <div className={`rounded-2xl border shadow-sm px-8 py-10 text-center
              ${score ==5 ? "bg-white border-gray-200" : "bg-white border-gray-200"}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5
                ${score ==5 ? "bg-gray-700" : "bg-red-100"}`}>
                {score ==5 ? (
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
              
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                Registration Submitted — Pending Verification
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                {score ==5
                  ? "Your complete freelancer profile, portfolio, and admission test (5/5) have been submitted. Your account is pending administrator verification before you can sign in."
                  : "Sorry, you did not reach the passing score. You can try again."}
              </p>
              <Link
                to="/login"
                className="inline-block px-6 py-3 bg-gray-800 text-white text-sm font-bold rounded-xl hover:bg-gray-900 transition"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        ) : (
          // Questions form — stays visible on fail, wrong picks turn red
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl">
                {submitError}
              </div>
            )}
            {/* Failed attempt banner */}
            
            {QUESTIONS.map((q, qi) => (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm px-7 py-6"
              >
                {/* Question */}
                <div className="flex items-start gap-3 mb-5">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-gray-700 text-white text-xs font-bold flex items-center justify-center mt-0.5">
                    {q.id}
                  </span>
                  <p className="text-sm font-semibold text-gray-700 leading-relaxed">{q.question}</p>
                </div>

                {/* Options */}
                <div className="space-y-2.5 pl-10">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const isWrong = checked && selected && oi !== CORRECT_ANSWERS[q.id];
                    return (
                      <label
                        key={oi}
                        onClick={() => handleSelect(q.id, oi)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all duration-150
                          ${isWrong
                            ? "border-red-400 bg-red-50 text-red-600"
                            : selected
                              ? "border-gray-700 bg-gray-700 text-white"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-400 hover:bg-gray-100"
                          }`}
                      >
                        {/* Custom radio */}
                        <div className={`shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors
                          ${isWrong ? "border-red-400" : selected ? "border-white" : "border-gray-400"}`}>
                          {selected && <div className={`w-2 h-2 rounded-full ${isWrong ? "bg-red-400" : "bg-white"}`} />}
                        </div>
                        <span className="text-sm leading-snug">{opt}</span>
                      </label>
                    );
                  })}
                </div>

                {/* Unanswered indicator */}
                {error && answers[q.id] === undefined && (
                  <p className="text-xs text-red-500 mt-3 pl-10">Please select an answer for this question.</p>
                )}
              </div>
            ))}

            {/* Progress bar */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-7 py-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Progress</span>
                <span className="text-xs font-semibold text-gray-700">
                  {Object.keys(answers).length} / {QUESTIONS.length} answered
                </span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gray-700 rounded-full transition-all duration-300"
                  style={{ width: `${(Object.keys(answers).length / QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Error banner */}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-3">
                <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <p className="text-sm text-red-600 font-medium">Please answer all questions before submitting.</p>
              </div>
            )}

            {/* Submit */}
            <div className="flex justify-start">
              <button
                type="submit"
                className={`px-8 py-2.5 text-sm font-semibold rounded-lg transition-all duration-150 shadow-sm active:scale-95
                  ${allAnswered
                    ? "bg-gray-700 text-white hover:bg-gray-800"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                disabled={!allAnswered}
              >
                Complete Registration →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
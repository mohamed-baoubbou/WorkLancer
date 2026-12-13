import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getRegistrationDraft, updateRegistrationDraft } from "../utils/registrationDraft";

export default function Register() {
  const draft = getRegistrationDraft();
  const [info, setInfo] = useState({
    name: draft.name || "",
    lastname: draft.lastname || "",
    email: draft.email || "",
    password: draft.password || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!info.name.trim() || !info.lastname.trim()) {
        throw { message: "First name and last name are required." };
      }

      if (!info.email.trim()) {
        throw { message: "Email address is required." };
      }

      if (info.password.length < 8) {
        throw { message: "Password must be at least 8 characters." };
      }

      const payload = {
        name: info.name.trim(),
        lastname: info.lastname.trim(),
        email: info.email.trim().toLowerCase(),
        password: info.password,
      };

      const res = await fetch("http://127.0.0.1:8000/api/register/validate-step1", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw data;
      }

      // Persist Step 1 data locally — NO database user is created yet.
      updateRegistrationDraft(payload);

      navigate("/register/welcome");
    } catch (err) {
      setError(err?.message || "Please check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50/30 " +
    "focus:bg-white focus:border-gray-700 focus:ring-4 focus:ring-gray-700/5 " +
    "outline-none transition duration-200 placeholder:text-gray-300";
  const labelClass =
    "block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1";

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-[0_10px_50px_-12px_rgba(0,0,0,0.1)] p-8 border border-gray-100">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gray-700 text-white mb-4 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c0 2.392-.838 4.617-2.197 6.071m0 0A3.333 3.333 0 0115 12.455c1.157.194 2.197.833 2.197 2.223 0 1.254-1.127 2.254-2.197 2.254h-1.061l1.061 2.254V21" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Create Account</h2>
          <p className="text-gray-400 mt-2 text-sm font-medium">Join the WorkLancer community</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>First Name</label>
              <input
                type="text"
                name="name"
                value={info.name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Jane"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Last Name</label>
              <input
                type="text"
                name="lastname"
                value={info.lastname}
                onChange={handleChange}
                className={inputClass}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              name="email"
              value={info.email}
              onChange={handleChange}
              className={inputClass}
              placeholder="jane@example.com"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <input
              type="password"
              name="password"
              value={info.password}
              onChange={handleChange}
              className={inputClass}
              placeholder="••••••••"
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-lg bg-gray-700 text-white font-bold tracking-wide text-sm hover:bg-gray-800 hover:shadow-lg active:scale-[0.99] transition-all duration-200 shadow-gray-700/20 shadow-md disabled:opacity-60"
          >
            {loading ? "CONTINUING..." : "CONTINUE"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-50 text-center text-sm text-gray-400">
          Already have an account?
          <Link to="/login" className="text-gray-700 font-bold ml-1 hover:underline underline-offset-4">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

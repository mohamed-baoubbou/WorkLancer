import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin } = useAuth();
  const [info, setInfo] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isPendingVerification, setIsPendingVerification] = useState(false);

  useEffect(() => {
    if (location.state?.pendingVerification) {
      setIsPendingVerification(true);
      setError(
        location.state.message ||
        "Registration submitted. Your account is pending verification by an administrator."
      );
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setIsPendingVerification(false);

    fetch("http://127.0.0.1:8000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(info),
    })
      .then((response) => response.json().then((data) => {
        if (!response.ok) throw data;
        return data;
      }))
      .then((data) => {
        authLogin(data.token, data.user);
        navigate("/");
      })
      .catch((err) => {
        setIsPendingVerification(Boolean(err?.pending_verification));
        setError(err.message || "Invalid credentials. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      {/* Decorative background element */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-[0_10px_50px_-12px_rgba(0,0,0,0.1)] p-8 border border-gray-100">

        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gray-700 text-white mb-4 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-gray-400 mt-2 text-sm font-medium">
            Sign in to your WorkLancer account
          </p>
        </div>

        {error && (
          <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 text-sm ${isPendingVerification
            ? "bg-amber-50 border border-amber-200 text-amber-800"
            : "bg-red-50 border border-red-100 text-red-600 animate-shake"
            }`}>
            <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-medium leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={info.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50/30
                         focus:bg-white focus:border-gray-700 focus:ring-4 focus:ring-gray-700/5 
                         outline-none transition duration-200 placeholder:text-gray-300"
              placeholder="jane@example.com"
              required
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-1 px-1">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Password</label>
              <button type="button" className="text-xs font-bold text-gray-700 hover:underline">Forgot?</button>
            </div>
            <input
              type="password"
              name="password"
              value={info.password}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50/30
                         focus:bg-white focus:border-gray-700 focus:ring-4 focus:ring-gray-700/5 
                         outline-none transition duration-200 placeholder:text-gray-300"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-lg bg-gray-700 text-white 
                       font-bold tracking-wide text-sm
                       hover:bg-gray-800 hover:shadow-lg
                       active:scale-[0.99]
                       transition-all duration-200 shadow-gray-700/20 shadow-md
                       disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                SIGNING IN...
              </>
            ) : "SIGN IN"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-50 text-center text-sm text-gray-400">
          Don't have an account?
          <Link to="/register" className="text-gray-700 font-bold ml-1 hover:underline underline-offset-4">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

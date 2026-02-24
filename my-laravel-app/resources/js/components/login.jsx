import { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  const [info, setInfo] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(info);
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
            className="w-full py-4 rounded-lg bg-gray-700 text-white 
                       font-bold tracking-wide text-sm
                       hover:bg-gray-800 hover:shadow-lg
                       active:scale-[0.99]
                       transition-all duration-200 shadow-gray-700/20 shadow-md"
          >
            SIGN IN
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

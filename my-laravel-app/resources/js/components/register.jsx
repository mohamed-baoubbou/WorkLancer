import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [info, setInfo] = useState({
    name: "",
    lastname: "",
    email: "",
    password: "",
  });
  const [status, setStatus] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    fetch("http://127.0.0.1:8000/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(info),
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
        if (data.token) {
          localStorage.setItem("auth_token", data.token);
        }
        navigate(`/register/welcome`);
      })
      .catch((error) => {
        console.error("Registration error:", error);
        const message = error?.message || JSON.stringify(error);
        alert("Error d'inscription \n" + message);
      });
  };

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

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
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight">
            Create Account
          </h2>
          <p className="text-gray-400 mt-2 text-sm font-medium">
            Join the WorkLancer community
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1">First Name</label>
              <input
                type="text"
                name="name"
                value={info.name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50/30
                           focus:bg-white focus:border-gray-700 focus:ring-4 focus:ring-gray-700/5 
                           outline-none transition duration-200 placeholder:text-gray-300"
                placeholder="Jane"
                required
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1">Last Name</label>
              <input
                type="text"
                name="lastname"
                value={info.lastname}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50/30
                           focus:bg-white focus:border-gray-700 focus:ring-4 focus:ring-gray-700/5 
                           outline-none transition duration-200 placeholder:text-gray-300"
                placeholder="Doe"
                required
              />
            </div>
          </div>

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
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1">Password</label>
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
            CREATE ACCOUNT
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
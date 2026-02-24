import { Routes, Route, Link } from "react-router-dom";
import Register from "./register";
import Login from "./login";

function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-4xl font-bold mb-4">Welcome to WorkLancer</h1>
      <div className="flex gap-4">
        <Link to="/login" className="px-6 py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-800 transition shadow-md">Login</Link>
        <Link to="/register" className="px-6 py-2 rounded-lg border-2 border-gray-700 text-gray-700 font-bold hover:bg-gray-50 transition">Register</Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;
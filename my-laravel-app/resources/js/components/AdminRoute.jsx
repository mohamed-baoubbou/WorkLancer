import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

const AdminRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const token = localStorage.getItem("auth_token");

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("http://127.0.0.1:8000/api/me", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.user && data.user.typeUser && data.user.typeUser.toLowerCase() === "admin") {
          setIsAdmin(true);
        }
      })
      .catch((error) => {
        console.error("Error verifying admin status:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
        <Loader2 className="w-10 h-10 text-gray-900 animate-spin" />
      </div>
    );
  }

  if (!token || !isAdmin) {
    // Redirect non-admins to home or login
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;

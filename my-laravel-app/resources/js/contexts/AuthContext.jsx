import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('auth_token');

  const fetchUser = async () => {
    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/me', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('auth_token');
        }
        throw new Error(data.message || 'Failed to fetch user');
      }

      setUser(data.user);
    } catch (err) {
      console.error('Auth error:', err);
      setUser(null);
      // If token is invalid, clear it
      if (err.message?.includes('Unauthenticated')) {
        localStorage.removeItem('auth_token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [token]);

  const refreshUser = () => {
    setLoading(true);
    fetchUser();
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_token');
  };

  const value = {
    user,
    loading,
    refreshUser,
    logout,
    isAuthenticated: !!user,
    isClient: user?.typeUser === 'client',
    isFreelancer: user?.typeUser === 'freelancer',
    isAdmin: user?.typeUser === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

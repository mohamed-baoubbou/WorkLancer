import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('auth_token')));

  const fetchUser = useCallback(async (activeToken) => {
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/me', {
        headers: {
          Authorization: `Bearer ${activeToken}`,
          Accept: 'application/json',
        },
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('auth_token');
          setToken(null);
        }
        throw new Error(data.message || 'Failed to fetch user');
      }

      setUser(data.user);
    } catch (err) {
      console.error('Auth error:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    fetchUser(token);
  }, [token, fetchUser]);

  // Sync across tabs if localStorage changes
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'auth_token') {
        const nextToken = e.newValue;
        setToken(nextToken);
        if (!nextToken) {
          setUser(null);
          setLoading(false);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback((newToken, userData = null) => {
    localStorage.setItem('auth_token', newToken);
    if (userData) {
      setUser(userData);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setToken(newToken);
  }, []);

  const refreshUser = useCallback(() => {
    const currentToken = localStorage.getItem('auth_token');
    setLoading(true);
    fetchUser(currentToken);
  }, [fetchUser]);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const role = user?.typeUser?.toLowerCase();

  const value = {
    user,
    token,
    loading,
    login,
    refreshUser,
    logout,
    isAuthenticated: !!user,
    isClient: role === 'client',
    isFreelancer: role === 'freelancer',
    isAdmin: role === 'admin',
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

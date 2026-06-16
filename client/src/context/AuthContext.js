import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const token  = localStorage.getItem('vh_token');
    const stored = localStorage.getItem('vh_user');
    if (token && stored) {
      try { setUser(JSON.parse(stored)); } catch { /* malformed */ }
    }
    setLoading(false);
  }, []);

  const login = useCallback((token, userData) => {
    localStorage.setItem('vh_token', token);
    localStorage.setItem('vh_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('vh_token');
    localStorage.removeItem('vh_user');
    setUser(null);
  }, []);

  // Call after profile edits so sidebar/header stay fresh
  const refreshUser = useCallback(async () => {
    try {
      const { user: fresh } = await authAPI.getMe();
      localStorage.setItem('vh_user', JSON.stringify(fresh));
      setUser(fresh);
    } catch {
      logout();
    }
  }, [logout]);

  const updateUser = useCallback((partial) => {
    setUser(prev => {
      const merged = { ...prev, ...partial };
      localStorage.setItem('vh_user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

export default AuthContext;

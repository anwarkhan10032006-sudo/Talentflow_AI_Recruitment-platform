import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('talentflow_token'));
  const [loading, setLoading] = useState(true);

  // ── On mount: restore session from localStorage ──────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('talentflow_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authService.getMe();
        setUser(data.user || data.data || null);
        setToken(savedToken);
      } catch {
        // Token invalid or expired
        localStorage.removeItem('talentflow_token');
        localStorage.removeItem('talentflow_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  // ── Save token & user to localStorage whenever they change ───────────────
  useEffect(() => {
    if (token) {
      localStorage.setItem('talentflow_token', token);
    } else {
      localStorage.removeItem('talentflow_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('talentflow_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('talentflow_user');
    }
  }, [user]);

  // ── Register ─────────────────────────────────────────────────────────────
  const register = useCallback(async (userData) => {
    const { data } = await authService.register(userData);
    const newToken = data.token || data.data?.token;
    const newUser = data.user || data.data?.user;
    setToken(newToken);
    setUser(newUser);
    return data;
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password, role) => {
    const { data } = await authService.login({ email, password, role });
    const newToken = data.token || data.data?.token;
    const newUser = data.user || data.data?.user;
    setToken(newToken);
    setUser(newUser);
    return data;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('talentflow_token');
    localStorage.removeItem('talentflow_user');
  }, []);

  // ── Switch Active Role ────────────────────────────────────────────────────
  const switchRole = useCallback(async (role) => {
    const { data } = await authService.switchRole(role);
    setUser(data.user || data.data?.user);
    return data;
  }, []);

  // ── Update User in state ──────────────────────────────────────────────────
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  // ── Helper: get dashboard route for role ─────────────────────────────────
  const getDashboardRoute = useCallback((role) => {
    const routes = { candidate: '/candidate', recruiter: '/recruiter', employee: '/employee' };
    return routes[role] || '/';
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    switchRole,
    updateUser,
    getDashboardRoute,
    activeRole: user?.activeRole || null,
    userRoles: user?.roles || [],
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

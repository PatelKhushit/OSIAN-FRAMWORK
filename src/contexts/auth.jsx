import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { setOnAuthFailure, clearAccessToken } from '../lib/axios.js';
import * as authApi from '../api/auth.api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setOnAuthFailure(() => {
      clearAccessToken();
      setUser(null);
    });

    let mounted = true;
    (async () => {
      try {
        const res = await authApi.refresh();
        if (!mounted) return;
        setUser(res?.data?.user || null);
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network errors during logout — client state is cleared regardless
    }
    setUser(null);
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } catch {
      // ignore network errors during logout
    }
    setUser(null);
  }, []);

  const value = { user, setUser, loading, isAdmin: user?.role === 'admin', logout, logoutAll };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

export default AuthContext;

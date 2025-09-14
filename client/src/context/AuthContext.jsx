import React, { createContext, useContext, useEffect, useState } from "react";
import  apiFetch  from   "../utils/api";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);



   async function login(email, password) {
    setLoading(true);
    try {
      const { status, body } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (status === 200 && body.token) {
        setToken(body.token);
        setUser(body.user);
        setLoading(false);
        return { ok: true, user: body.user };
      } else {
        setLoading(false);
        return { ok: false, error: body?.error || 'Login failed' };
      }
    } catch (err) {
      setLoading(false);
      return { ok: false, error: err.message || 'Network error' };
    }
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Refresh user info (re-fetch notes or call an endpoint if available).
  // Here we re-use /notes as a lightweight check and preserve user object.
  async function refreshUser() {
    try {
      const { status } = await apiFetch('/notes');
      if (status === 401) {
        logout();
      } else {
        // no explicit user refresh endpoint in backend — keep current user
        return { ok: true };
      }
    } catch {
      return { ok: false };
    }
  }

  const value = {
    user,
    token,
    login,
    logout,
    loading,
    refreshUser,
    setUser,
    setToken
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

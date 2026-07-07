import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("tracker_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me(token)
      .then(({ user }) => setUser(user))
      .catch(() => {
        setToken(null);
        localStorage.removeItem("tracker_token");
      })
      .finally(() => setLoading(false));
  }, [token]);

  async function login(email, password) {
    const { token, user } = await api.login(email, password);
    localStorage.setItem("tracker_token", token);
    setToken(token);
    setUser(user);
  }

  function logout() {
    localStorage.removeItem("tracker_token");
    setToken(null);
    setUser(null);
  }

  function can(permission) {
    return user?.permissions?.includes(permission) || user?.roles?.includes("Admin");
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

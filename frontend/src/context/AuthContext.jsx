import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setCsrf } from "../api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, authenticated: false, email: null });

  const refresh = useCallback(async () => {
    try {
      const d = await api("/auth/me");
      setCsrf(d.csrf);
      setState({ loading: false, authenticated: d.authenticated, email: d.email });
    } catch {
      setState({ loading: false, authenticated: false, email: null });
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const d = await api("/auth/login", { method: "POST", json: { email, password } });
    setCsrf(d.csrf);
    setState({ loading: false, authenticated: true, email: d.email });
  };

  const logout = async () => {
    const d = await api("/auth/logout", { method: "POST" });
    setCsrf(d.csrf);
    setState({ loading: false, authenticated: false, email: null });
  };

  return <AuthContext.Provider value={{ ...state, login, logout }}>{children}</AuthContext.Provider>;
}

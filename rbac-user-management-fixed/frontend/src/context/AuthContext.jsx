import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { setAccessToken } from "../api/client";
const C = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false);
  useEffect(() => {
    api
      .post("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        setUser(data.user);
      })
      .catch(() => {
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => setReady(true));
    const expired = () => {
      setAccessToken(null);
      setUser(null);
    };
    window.addEventListener("auth:expired", expired);
    return () => window.removeEventListener("auth:expired", expired);
  }, []);
  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }
  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }
  const value = useMemo(
    () => ({ user, ready, login, logout, setUser }),
    [user, ready],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useAuth = () => useContext(C);

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { login, logout, logoutAll, refresh } from "../services/auth.service";
import {
  clearAccessToken,
  setAccessToken,
  setAuthFailureHandler,
} from "../services/api";
const C = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const signOut = useCallback(async (all = false) => {
    try {
      all ? await logoutAll() : await logout();
    } catch {}
    clearAccessToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearAccessToken();
      setUser(null);
    });
    refresh()
      .then((r) => {
        setAccessToken(r.data.data.accessToken);
        setUser(r.data.data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (d) => {
    const r = await login(d);
    setAccessToken(r.data.data.accessToken);
    setUser(r.data.data.user);
    return r;
  }, []);
  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login: signIn,
      logout: () => signOut(false),
      logoutAll: () => signOut(true),
    }),
    [user, loading, signIn, signOut],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useAuth = () => useContext(C);

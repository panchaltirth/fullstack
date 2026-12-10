import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  clearAccessToken,
  setAccessToken,
  setAuthFailureHandler,
} from "../services/api";

import {
  login as loginRequest,
  refreshAccessToken,
  logout as logoutRequest,
  logoutAll as logoutAllRequest,
} from "../services/auth.service";

import useInactivityLogout from "../hooks/useInactivityLogout";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = Boolean(user);

  /**
   * Handle complete authentication failure.
   *
   * This is called by Axios when:
   *
   * access token expired
   *        ↓
   * refresh attempted
   *        ↓
   * refresh failed
   *
   * At that point the current session is no
   * longer considered authenticated.
   */
  const handleAuthFailure = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  /**
   * Register the authentication failure callback
   * with Axios.
   */
  useEffect(() => {
    setAuthFailureHandler(handleAuthFailure);

    return () => {
      setAuthFailureHandler(null);
    };
  }, [handleAuthFailure]);

  /**
   * Restore an existing session when the
   * application starts.
   *
   * The access token is intentionally only stored
   * in memory, so after a page reload we use the
   * HttpOnly refresh cookie to obtain a new one.
   */
  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const result = await refreshAccessToken();

        if (!mounted) {
          return;
        }

        setAccessToken(result.accessToken);

        setUser(result.user);
      } catch (error) {
        /**
         * No valid refresh session.
         *
         * This is expected for a user who has
         * never logged in or whose session expired.
         */
        if (mounted) {
          clearAccessToken();
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * LOGIN
   */
  const login = useCallback(async (credentials) => {
    const result = await loginRequest(credentials);

    setAccessToken(result.accessToken);

    setUser(result.user);

    return result;
  }, []);

  /**
   * LOGOUT CURRENT SESSION
   */
  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      /**
       * Always clear local authentication state,
       * even if the backend request fails.
       */
      clearAccessToken();
      setUser(null);
    }
  }, []);

  /**
   * LOGOUT ALL DEVICES
   */
  const logoutAll = useCallback(async () => {
    try {
      await logoutAllRequest();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  /**
   * 10-minute inactivity logout.
   */
  useInactivityLogout({
    enabled: isAuthenticated,
    onLogout: logout,
  });

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated,
      isLoading,
      login,
      logout,
      logoutAll,
    }),
    [user, isAuthenticated, isLoading, login, logout, logoutAll],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

export default AuthContext;

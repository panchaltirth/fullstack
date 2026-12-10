import { createContext, useContext, useEffect, useState } from "react";

import { login, logout, logoutAll, refresh } from "../services/auth.service";

import {
  api,
  setAccessToken,
  clearAccessToken,
  setAuthFailureHandler,
} from "../services/api";

const AuthContext = createContext(null);

const IDLE_TIMEOUT = 5 * 60 * 1000;
const ACTIVITY_HEARTBEAT = 2 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /*
  ==================================================
  GLOBAL AUTH FAILURE HANDLER
  ==================================================
  */

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearAccessToken();
      setUser(null);
    });
  }, []);

  /*
  ==================================================
  RESTORE SESSION ON PAGE LOAD
  ==================================================
  */

  useEffect(() => {
    const path = window.location.pathname;

    // Login page does not need session restoration
    if (path === "/login") {
      clearAccessToken();
      setUser(null);
      setLoading(false);
      return;
    }

    refresh()
      .then((response) => {
        const data = response.data.data;

        setAccessToken(data.accessToken);
        setUser(data.user);
      })
      .catch(() => {
        clearAccessToken();
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /*
  ==================================================
  LOGIN
  ==================================================
  */

  async function signIn({ email, password }) {
    const response = await login({
      email,
      password,
    });

    const data = response.data.data;

    setAccessToken(data.accessToken);
    setUser(data.user);

    return response;
  }

  /*
  ==================================================
  NORMAL LOGOUT
  ==================================================
  */

  async function signOut() {
    try {
      await logout();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }

  /*
  ==================================================
  LOGOUT ALL SESSIONS
  ==================================================
  */

  async function signOutAll() {
    try {
      await logoutAll();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }

  /*
  ==================================================
  ACTIVITY + INACTIVITY MANAGEMENT
  ==================================================

  Two things happen here:

  1. Every user interaction resets the
     5-minute inactivity timer.

  2. Every 2 minutes, if the user has
     actually been active, we tell the
     backend about the activity.

  This keeps last_activity_at in the
  database reasonably accurate without
  making a request on every mouse movement.
  */

  // useEffect(() => {
  //   if (!user) {
  //     return;
  //   }

  //   let idleTimer = null;
  //   let heartbeatTimer = null;

  //   let hasActivity = false;

  //   /*
  //   ==================================================
  //   LOGOUT BECAUSE OF INACTIVITY
  //   ==================================================
  //   */

  //   async function handleInactive() {
  //     try {
  //       /*
  //       Ask backend to verify the session.

  //       api.js deliberately does NOT attempt
  //       refresh-token logic when this endpoint
  //       returns 401.
  //       */
  //       await api.post("/auth/activity");

  //       /*
  //       If backend says the session is still
  //       active, start the timer again.
  //       */
  //       resetIdleTimer();
  //     } catch (error) {
  //       if (error.response?.status === 401) {
  //         clearAccessToken();
  //         setUser(null);
  //       }
  //     }
  //   }

  //   /*
  //   ==================================================
  //   RESET 5-MINUTE IDLE TIMER
  //   ==================================================
  //   */

  //   function resetIdleTimer() {
  //     if (idleTimer) {
  //       clearTimeout(idleTimer);
  //     }

  //     idleTimer = setTimeout(handleInactive, IDLE_TIMEOUT);
  //   }

  //   /*
  //   ==================================================
  //   USER ACTIVITY
  //   ==================================================
  //   */

  //   function handleUserActivity() {
  //     hasActivity = true;

  //     resetIdleTimer();
  //   }

  //   /*
  //   ==================================================
  //   PERIODIC BACKEND HEARTBEAT
  //   ==================================================

  //   We don't send a request every time the
  //   mouse moves.

  //   Instead:

  //   - user interacts
  //   - hasActivity becomes true
  //   - after 2 minutes heartbeat checks it
  //   - if active, request backend
  //   - reset hasActivity to false
  //   */

  //   heartbeatTimer = setInterval(async () => {
  //     if (!hasActivity) {
  //       return;
  //     }

  //     hasActivity = false;

  //     try {
  //       await api.post("/auth/activity");
  //     } catch (error) {
  //       if (error.response?.status === 401) {
  //         clearAccessToken();
  //         setUser(null);
  //       }
  //     }
  //   }, ACTIVITY_HEARTBEAT);

  //   /*
  //   ==================================================
  //   LISTEN FOR USER ACTIVITY
  //   ==================================================
  //   */

  //   window.addEventListener("mousemove", handleUserActivity);

  //   window.addEventListener("mousedown", handleUserActivity);

  //   window.addEventListener("keydown", handleUserActivity);

  //   window.addEventListener("touchstart", handleUserActivity);

  //   /*
  //   Start the inactivity timer
  //   immediately after authentication.
  //   */
  //   resetIdleTimer();

  //   /*
  //   ==================================================
  //   CLEANUP
  //   ==================================================
  //   */

  //   return () => {
  //     if (idleTimer) {
  //       clearTimeout(idleTimer);
  //     }

  //     if (heartbeatTimer) {
  //       clearInterval(heartbeatTimer);
  //     }

  //     window.removeEventListener("mousemove", handleUserActivity);

  //     window.removeEventListener("mousedown", handleUserActivity);

  //     window.removeEventListener("keydown", handleUserActivity);

  //     window.removeEventListener("touchstart", handleUserActivity);
  //   };
  // }, [user]);

  /*
  ==================================================
  AUTH CONTEXT VALUE
  ==================================================
  */

  const value = {
    user,
    loading,

    isAuthenticated: user !== null,

    login: signIn,

    logout: signOut,

    logoutAll: signOutAll,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

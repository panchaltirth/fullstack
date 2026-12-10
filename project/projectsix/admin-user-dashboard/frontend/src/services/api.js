import axios from "axios";

const API_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Separate Axios client for refresh requests.
 *
 * IMPORTANT:
 * Never use the main `api` instance for refresh.
 * Otherwise the response interceptor can recursively
 * intercept its own 401 response.
 */
const refreshClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Access token lives only in memory.
 *
 * We intentionally do NOT store it in localStorage.
 */
let accessToken = null;

/**
 * When multiple requests receive 401 at the same time,
 * they all wait for the SAME refresh request.
 *
 * Example:
 *
 * Request A → 401 ─┐
 * Request B → 401 ─┼→ ONE refresh request
 * Request C → 401 ─┘
 */
let refreshPromise = null;

/**
 * AuthContext registers this callback.
 *
 * If refresh completely fails, the Axios layer tells
 * AuthContext that the user must be logged out.
 */
let authFailureHandler = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
}

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler;
}

/**
 * REQUEST INTERCEPTOR
 *
 * Attach the current access token to every protected
 * request.
 */
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers = config.headers || {};

      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * RESPONSE INTERCEPTOR
 *
 * If access token expired:
 *
 * 401
 * ↓
 * refresh
 * ↓
 * receive new access token
 * ↓
 * retry original request
 */
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    /**
     * No response means network/server error.
     */
    if (!error.response) {
      return Promise.reject(error);
    }

    /**
     * Only handle 401 responses.
     */
    if (error.response.status !== 401) {
      return Promise.reject(error);
    }

    /**
     * Never retry the same request twice.
     */
    if (originalRequest?._retry) {
      return Promise.reject(error);
    }

    /**
     * Never try to refresh the refresh endpoint
     * itself.
     */
    if (originalRequest?.url?.includes("/auth/refresh")) {
      handleAuthenticationFailure();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      /**
       * If another request is already refreshing,
       * wait for that same promise.
       *
       * Otherwise start a new refresh request.
       */
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post("/auth/refresh")
          .then((response) => {
            const newAccessToken = response.data?.data?.accessToken;

            if (!newAccessToken) {
              throw new Error(
                "Refresh response did not contain an access token",
              );
            }

            setAccessToken(newAccessToken);

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      /**
       * Retry original request with
       * the newly generated access token.
       */
      originalRequest.headers = originalRequest.headers || {};

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      /**
       * Refresh failed.
       *
       * Clear in-memory access token and
       * let AuthContext handle the logout.
       */
      handleAuthenticationFailure();

      return Promise.reject(refreshError);
    }
  },
);

/**
 * Handle authentication failure centrally.
 */
function handleAuthenticationFailure() {
  clearAccessToken();

  if (typeof authFailureHandler === "function") {
    authFailureHandler();
  }
}

export default api;

import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

let accessToken = null;
let refreshPromise = null;

let onAuthFailure = () => {};

export function setAccessToken(token) {
  accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
}

export function setAuthFailureHandler(handler) {
  onAuthFailure = handler;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (originalRequest?.url?.includes("/auth/activity")) {
      throw error;
    }

    if (error.response?.status !== 401) {
      throw error;
    }

    if (originalRequest?._retry) {
      throw error;
    }

    originalRequest._retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshClient
        .post("/auth/refresh")
        .then((response) => {
          const newToken = response.data.data.accessToken;

          accessToken = newToken;

          return newToken;
        })
        .catch((error) => {
          accessToken = null;

          onAuthFailure();

          throw error;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    const newToken = await refreshPromise;

    originalRequest.headers.Authorization = `Bearer ${newToken}`;

    return api(originalRequest);
  },
);

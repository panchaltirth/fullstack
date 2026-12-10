import api from "./api";

/**
 * LOGIN
 *
 * Backend:
 * POST /api/auth/login
 *
 * The backend returns:
 * {
 *   accessToken,
 *   user
 * }
 *
 * The refresh token is NOT returned in JSON.
 * It is stored by the backend as an HttpOnly cookie.
 */
export async function login(credentials) {
  const response = await api.post("/auth/login", credentials);

  return response.data.data;
}

/**
 * REFRESH ACCESS TOKEN
 *
 * The browser automatically sends the
 * HttpOnly refreshToken cookie because
 * api.js uses withCredentials: true.
 */
export async function refreshAccessToken() {
  const response = await api.post("/auth/refresh");

  return response.data.data;
}

/**
 * LOGOUT CURRENT SESSION
 */
export async function logout() {
  const response = await api.post("/auth/logout");

  return response.data.data;
}

/**
 * LOGOUT FROM ALL DEVICES
 *
 * Requires the current access token.
 * api.js automatically attaches:
 *
 * Authorization: Bearer <accessToken>
 */
export async function logoutAll() {
  const response = await api.post("/auth/logout-all");

  return response.data.data;
}

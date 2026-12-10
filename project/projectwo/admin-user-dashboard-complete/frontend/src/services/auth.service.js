import { api } from "./api";
export const login = (d) => api.post("/auth/login", d);
export const logout = () => api.post("/auth/logout");
export const logoutAll = () => api.post("/auth/logout-all");
export const refresh = () => api.post("/auth/refresh");

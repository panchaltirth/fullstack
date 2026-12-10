import { api } from "./api";

export const getUsers = (p) => api.get("/admin/users", { params: p });

export const getUserById = (id) => api.get(`/admin/users/${id}`);

export const createUser = (data) => api.post("/admin/users", data);

export const updateUser = (id, data) => api.patch(`/admin/users/${id}`, data);

export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

export const bulkDeleteUsers = (ids) =>
  api.delete("/admin/users/bulk", {
    data: { userIds: ids },
  });

export const getDashboard = () => api.get("/admin/dashboard");

export const getPermissions = () => api.get("/admin/permissions");

export const getProfile = () => api.get("/profile");

export const updateProfile = (data) => api.patch("/profile", data);

export const uploadProfileAvatar = (formData) =>
  api.post("/profile/avatar", formData);

export const getUserFiles = (id) => api.get(`/admin/users/${id}/files`);

export const uploadUserFiles = (id, formData) =>
  api.post(`/admin/users/${id}/files`, formData);

export const deleteUserFile = (id, fileId) =>
  api.delete(`/admin/users/${id}/files/${fileId}`);

export const viewUserFile = (id, fileId) =>
  api.get(`/admin/users/${id}/files/${fileId}/view`, {
    responseType: "blob",
  });

export const getUserAvatar = (id) =>
  api
    .get(`/files/users/${id}/avatar`, {
      responseType: "blob",
    })
    .then((response) => URL.createObjectURL(response.data));

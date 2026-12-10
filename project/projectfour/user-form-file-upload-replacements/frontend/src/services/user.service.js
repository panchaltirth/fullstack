import { api } from "./api";

export const getUsers = (params) =>
  api.get("/admin/users", { params });

export const getUserById = (id) =>
  api.get(`/admin/users/${id}`);

export const createUser = (data) =>
  api.post("/admin/users", data);

export const updateUser = (id, data) =>
  api.patch(`/admin/users/${id}`, data);

export const deleteUser = (id) =>
  api.delete(`/admin/users/${id}`);

export const bulkDeleteUsers = (ids) =>
  api.delete("/admin/users/bulk", {
    data: { userIds: ids },
  });

export const getDashboard = () =>
  api.get("/admin/dashboard");

export const getPermissions = () =>
  api.get("/admin/permissions");

export const getProfile = () =>
  api.get("/profile");

export const updateProfile = (data) =>
  api.patch("/profile", data);

export const uploadProfileAvatar = (formData) =>
  api.post("/profile/avatar", formData);

export const getUserFiles = (userId) =>
  api.get(`/files/user/${userId}`);

export const uploadUserFiles = (userId, formData) =>
  api.post(`/files/user/${userId}`, formData);

export const viewUserFile = (userId, fileId) =>
  api.get(`/files/user/${userId}/${fileId}/view`, {
    responseType: "blob",
  });

export const deleteUserFile = (userId, fileId) =>
  api.delete(`/files/user/${userId}/${fileId}`);

// Kept for compatibility with any older component that still calls this.
export const uploadUserAvatar = (userId, formData) =>
  api.post(`/files/user/${userId}`, formData);

export const getUserAvatar = (userId) =>
  api
    .get(`/files/user/${userId}/avatar/view`, {
      responseType: "blob",
    })
    .then((response) => URL.createObjectURL(response.data));

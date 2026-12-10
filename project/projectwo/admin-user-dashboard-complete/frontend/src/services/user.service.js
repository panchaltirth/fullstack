import { api } from "./api";

export const getUsers = (params) => api.get("/admin/users", { params });

export const getUserById = (id) => api.get(`/admin/users/${id}`);

export const createUser = (formData) => api.post("/admin/users", formData);

export const updateUser = (id, formData) =>
  api.patch(`/admin/users/${id}`, formData);

export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

export const bulkDeleteUsers = (ids) =>
  api.delete("/admin/users/bulk", {
    data: {
      userIds: ids,
    },
  });

export const getDashboard = () => api.get("/admin/dashboard");

export const getPermissions = () => api.get("/admin/permissions");

export const getProfile = () => api.get("/profile");

export const updateProfile = (data) => api.patch("/profile", data);
export const getUserDashboard = () => api.get("/user/dashboard");

export const getUserProfile = () => api.get("/user/profile");

export const updateUserProfile = (data) => api.patch("/user/profile", data);
/*
|--------------------------------------------------------------------------
| Admin user files
|--------------------------------------------------------------------------
| These DO NOT use user_files.
|
| Files are stored in:
| users.avatar
| users.gallery
|
| These endpoints are protected by the admin middleware.
|--------------------------------------------------------------------------
*/

export const viewUserAvatar = (userId) =>
  api.get(`/admin/users/${userId}/files/avatar`, {
    responseType: "blob",
  });

export const viewUserGalleryFile = (userId, index) =>
  api.get(`/admin/users/${userId}/files/gallery/${index}`, {
    responseType: "blob",
  });

export const deleteUserAvatar = (userId) =>
  api.delete(`/admin/users/${userId}/files/avatar`);

export const deleteUserGalleryFile = (userId, index) =>
  api.delete(`/admin/users/${userId}/files/gallery/${index}`);

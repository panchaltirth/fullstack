import { api } from "./api";

export const getUsers = (params) => api.get("/admin/users", { params });

export const getUserById = (id) => api.get(`/admin/users/${id}`);

// data can be a FormData object. UserForm sends the complete user + files
// in one multipart/form-data request.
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

export const viewUserFile = (userId, type, index = null) => {
  const suffix = type === "gallery" ? `/${index}` : "";

  return api.get(`/admin/users/${userId}/files/${type}${suffix}`, {
    responseType: "blob",
  });
};

export const deleteUserFile = (userId, type, index = null) => {
  const suffix = type === "gallery" ? `/${index}` : "";

  return api.delete(`/admin/users/${userId}/files/${type}${suffix}`);
};

// Compatibility helper for older code. The new admin user flow does not
// use a separate upload request; files are sent with createUser/updateUser.
export const uploadUserFiles = () => {
  throw new Error(
    "uploadUserFiles is no longer used. Send avatar/gallery with createUser or updateUser.",
  );
};

export const uploadUserAvatar = () => {
  throw new Error(
    "uploadUserAvatar is no longer used. Send avatar with createUser/updateUser.",
  );
};

export const getUserAvatar = (userId) =>
  viewUserFile(userId, "avatar").then((response) =>
    URL.createObjectURL(response.data),
  );

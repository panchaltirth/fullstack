import api from "./api";

export async function getUsers(params = {}) {
  const response = await api.get("/admin/users", {
    params,
  });

  return response.data.data;
}

export async function getUserById(id) {
  const response = await api.get(
    `/admin/users/${id}`
  );

  return response.data.data;
}

export async function createUser(userData) {
  const response = await api.post(
    "/admin/users",
    userData
  );

  return response.data.data;
}

export async function updateUser(id, userData) {
  const response = await api.patch(
    `/admin/users/${id}`,
    userData
  );

  return response.data.data;
}

export async function deleteUser(id) {
  const response = await api.delete(
    `/admin/users/${id}`
  );

  return response.data.data;
}

export async function bulkDeleteUsers(userIds) {
  const response = await api.delete(
    "/admin/users/bulk",
    {
      data: { userIds },
    }
  );

  return response.data.data;
}

export async function getPermissions() {
  const response = await api.get(
    "/permissions"
  );

  return response.data.data;
}

export async function getProfile() {
  const response = await api.get("/profile");

  return response.data.data;
}

export async function updateProfile(profileData) {
  const response = await api.patch(
    "/profile",
    profileData
  );

  return response.data.data;
}

export async function uploadProfileAvatar(file) {
  const formData = new FormData();

  formData.append("avatar", file);

  const response = await api.post(
    "/profile/avatar",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data.data;
}

export async function uploadUserAvatar(userId, file) {
  const formData = new FormData();

  formData.append("avatar", file);

  const response = await api.post(
    `/admin/users/${userId}/avatar`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data.data;
}
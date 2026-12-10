import { http } from "./http.js";
export async function getUsers(params, signal) {
  const { data } = await http.get("/users", { params, signal });
  return data;
}
export async function createUser(formData) {
  return (await http.post("/users", formData)).data;
}
export async function updateUser(id, formData) {
  return (await http.put(`/users/${id}`, formData)).data;
}
export async function deleteUser(id) {
  return (await http.delete(`/users/${id}`)).data;
}
export async function bulkDeleteUsers(ids) {
  return (await http.delete("/users", { data: { ids } })).data;
}
export async function inlineUpdate(id, field, value) {
  return (await http.patch(`/users/${id}/inline`, { field, value })).data;
}
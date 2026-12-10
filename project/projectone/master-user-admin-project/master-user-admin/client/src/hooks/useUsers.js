import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  bulkDeleteUsers,
  createUser,
  deleteUser,
  getUsers,
  inlineUpdate,
  updateUser,
} from "../api/users.api.js";

export function usersKey(params) {
  return ["users", params];
}
export function useUsers(params) {
  return useQuery({
    queryKey: usersKey(params),
    queryFn: ({ signal }) => getUsers(params, signal),
    placeholderData: (previous) => previous,
    staleTime: 10_000,
    retry: 2,
  });
}
export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}
export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }) => updateUser(id, formData),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}
export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}
export function useInlineUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, field, value }) => inlineUpdate(id, field, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}
export function useBulkDelete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteUsers,
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: ["users"] });
      const snapshots = qc.getQueriesData({ queryKey: ["users"] });
      for (const [key, old] of snapshots)
        if (old?.data)
          qc.setQueryData(key, {
            ...old,
            data: old.data.filter((u) => !ids.includes(u.id)),
            pagination: {
              ...old.pagination,
              total: Math.max(0, old.pagination.total - ids.length),
            },
          });
      return { snapshots };
    },
    onError: (_err, _ids, context) =>
      context?.snapshots?.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSettled: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

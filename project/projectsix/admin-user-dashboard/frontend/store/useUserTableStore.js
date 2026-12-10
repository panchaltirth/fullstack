import { create } from "zustand";

const DEFAULT_QUERY = {
  page: 1,
  limit: 10,
  search: "",
  role: "",
  status: "",
  department: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

const useUserTableStore = create((set) => ({
  // =========================================
  // TABLE QUERY
  // =========================================

  query: DEFAULT_QUERY,

  setQuery: (updates) =>
    set((state) => ({
      query: {
        ...state.query,
        ...updates,
      },
    })),

  resetQuery: () =>
    set({
      query: DEFAULT_QUERY,
    }),

  // =========================================
  // SELECTED USERS
  // =========================================

  selectedUserIds: [],

  setSelectedUserIds: (ids) =>
    set({
      selectedUserIds: ids,
    }),

  toggleUserSelection: (userId) =>
    set((state) => {
      const exists = state.selectedUserIds.includes(userId);

      return {
        selectedUserIds: exists
          ? state.selectedUserIds.filter((id) => id !== userId)
          : [...state.selectedUserIds, userId],
      };
    }),

  selectUsers: (userIds) =>
    set((state) => ({
      selectedUserIds: [...new Set([...state.selectedUserIds, ...userIds])],
    })),

  deselectUsers: (userIds) =>
    set((state) => ({
      selectedUserIds: state.selectedUserIds.filter(
        (id) => !userIds.includes(id),
      ),
    })),

  clearSelection: () =>
    set({
      selectedUserIds: [],
    }),

  // =========================================
  // INLINE EDIT STATE
  // =========================================

  editingCell: null,

  setEditingCell: (cell) =>
    set({
      editingCell: cell,
    }),

  clearEditingCell: () =>
    set({
      editingCell: null,
    }),
}));

export default useUserTableStore;

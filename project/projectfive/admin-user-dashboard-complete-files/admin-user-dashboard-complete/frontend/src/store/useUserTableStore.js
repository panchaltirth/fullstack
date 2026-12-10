import { create } from "zustand";
export const useUserTableStore = create((set) => ({
  selected: new Set(),
  editing: null,
  setEditing: (editing) => set({ editing }),
  toggle: (id) =>
    set((s) => {
      const n = new Set(s.selected);
      n.has(id) ? n.delete(id) : n.add(id);
      return { selected: n };
    }),
  selectAll: (ids) => set({ selected: new Set(ids) }),
  clear: () => set({ selected: new Set() }),
}));

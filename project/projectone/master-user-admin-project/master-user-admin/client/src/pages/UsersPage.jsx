import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCreateUser, useUpdateUser, useUsers } from "../hooks/useUsers.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import UserForm, { emptyUser } from "../components/UserForm/UserForm.jsx";
import UserTable from "../components/UserTable/UserTable.jsx";

function readParams(sp) {
  return {
    page: Math.max(1, Number(sp.get("page")) || 1),
    limit: Math.min(100, Math.max(1, Number(sp.get("limit")) || 10)),
    search: sp.get("search") || "",
    country: sp.get("country") || "",
    gender: sp.get("gender") || "",
    sortBy: sp.get("sortBy") || "createdAt",
    sortOrder: sp.get("sortOrder") || "desc",
  };
}
export default function UsersPage() {
  const [sp, setSp] = useSearchParams();
  const [editingUser, setEditingUser] = useState(null);
  const state = readParams(sp);
  const debouncedSearch = useDebouncedValue(state.search, 300);
  const params = useMemo(
    () => ({ ...state, search: debouncedSearch }),
    [
      state.page,
      state.limit,
      state.country,
      state.gender,
      state.sortBy,
      state.sortOrder,
      debouncedSearch,
    ],
  );
  const query = useUsers(params);
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  function change(patch) {
    const next = { ...state, ...patch };
    const clean = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined) clean[k] = v;
    });
    setSp(clean);
  }
  function saved() {
    setEditingUser(null);
    alert("Saved successfully");
    query.refetch();
  }
  return (
    <main>
      <header>
        <h1>Master User Management</h1>
        <p>Complex React form + production-style server-side admin table</p>
      </header>
      <UserForm
        editingUser={editingUser}
        onSaved={saved}
        createMutation={createMutation}
        updateMutation={updateMutation}
      />
      {query.isError ? (
        <div className="card error-box">
          {query.error.userMessage || "Failed to load users"}{" "}
          <button onClick={() => query.refetch()}>Retry</button>
        </div>
      ) : null}
      <UserTable
        data={query.data?.data || []}
        pagination={
          query.data?.pagination || {
            page: state.page,
            limit: state.limit,
            total: 0,
            totalPages: 0,
          }
        }
        tableState={state}
        onStateChange={change}
        onEdit={setEditingUser}
      />
      {query.isFetching && <div className="fetching">Refreshing table…</div>}
    </main>
  );
}

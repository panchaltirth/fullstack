import { useEffect, useMemo, useState } from "react";

import { Link } from "react-router-dom";

import {
  deleteUser,
  bulkDeleteUsers,
  getUsers,
  updateUser,
} from "../services/user.service";

import { useUserTableStore } from "../store/useUserTableStore";

import useDebounce from "../hooks/useDebounce";

import ConfirmModal from "../components/ConfirmModal";

import { useToast } from "../context/ToastContext";

export default function Users() {
  /*
  ==================================================
  TABLE QUERY
  ==================================================
  */

  const [q, setQ] = useState({
    page: 1,
    limit: 10,
    search: "",
    role: "",
    status: "",
    department: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const search = useDebounce(q.search);

  /*
  ==================================================
  STATE
  ==================================================
  */

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(false);

  const [confirm, setConfirm] = useState(null);

  const [confirmLoading, setConfirmLoading] = useState(false);

  /*
  ==================================================
  USER TABLE STORE
  ==================================================
  */

  const { selected, toggle, selectAll, clear, editing, setEditing } =
    useUserTableStore();

  /*
  ==================================================
  TOAST
  ==================================================
  */

  const { show } = useToast();

  /*
  ==================================================
  LOAD USERS
  ==================================================
  */

  async function load() {
    setLoading(true);

    try {
      const response = await getUsers({
        ...q,
        search,
      });

      setData(response.data.data);
    } catch (error) {
      show(error.response?.data?.message || "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }

  /*
  ==================================================
  LOAD WHEN QUERY CHANGES
  ==================================================
  */

  useEffect(() => {
    load();
  }, [
    q.page,
    q.limit,
    search,
    q.role,
    q.status,
    q.department,
    q.sortBy,
    q.sortOrder,
  ]);

  /*
  ==================================================
  CURRENT PAGE IDS
  ==================================================
  */

  const ids = useMemo(() => data?.users?.map((user) => user.id) || [], [data]);

  /*
  ==================================================
  SELECT ALL
  ==================================================
  */

  const all = ids.length > 0 && ids.every((id) => selected.has(id));

  /*
  ==================================================
  ASK DELETE ONE USER
  ==================================================
  */

  function ask(id) {
    setConfirm({
      type: "one",
      ids: [id],
    });
  }

  /*
  ==================================================
  ASK BULK DELETE
  ==================================================
  */

  function askBulk() {
    setConfirm({
      type: "bulk",
      ids: [...selected],
    });
  }

  /*
  ==================================================
  EXECUTE DELETE
  ==================================================
  */

  async function execute() {
    if (!confirm) {
      return;
    }

    setConfirmLoading(true);

    try {
      if (confirm.type === "one") {
        await deleteUser(confirm.ids[0]);
      } else {
        await bulkDeleteUsers(confirm.ids);
      }

      show("Deleted successfully");

      clear();

      setConfirm(null);

      await load();
    } catch (error) {
      show(error.response?.data?.message || "Delete failed", "error");
    } finally {
      setConfirmLoading(false);
    }
  }

  /*
  ==================================================
  INLINE UPDATE
  ==================================================
  */

  async function inline(user, field, value) {
    /*
      Don't send the request if
      nothing actually changed.
    */
    if (user[field] === value) {
      setEditing(null);
      return;
    }

    try {
      await updateUser(user.id, {
        ...user,

        [field]: value,

        version: user.version,

        skills: user.skills || [],

        permissionIds: (user.permissions || []).map(
          (permission) => permission.id,
        ),
      });

      setEditing(null);

      await load();

      show("Updated");
    } catch (error) {
      show(error.response?.data?.message || "Update failed", "error");
    }
  }

  /*
  ==================================================
  SORT
  ==================================================
  */

  function sortBy(field) {
    setQ({
      ...q,

      sortBy: field,

      sortOrder: q.sortBy === field && q.sortOrder === "asc" ? "desc" : "asc",
    });
  }

  /*
  ==================================================
  START INLINE EDIT
  ==================================================
  */

  function startEditing(id, field) {
    setEditing({
      id,
      field,
    });
  }

  /*
  ==================================================
  RENDER INLINE TEXT FIELD
  ==================================================
  */

  function renderTextCell(user, field) {
    const isEditing = editing?.id === user.id && editing?.field === field;

    if (isEditing) {
      return (
        <input
          autoFocus
          defaultValue={user[field] || ""}
          onBlur={(event) => inline(user, field, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }

            if (event.key === "Escape") {
              setEditing(null);
            }
          }}
        />
      );
    }

    return (
      <span
        onDoubleClick={() => startEditing(user.id, field)}
        title="Double-click to edit"
        style={{
          cursor: "pointer",
        }}
      >
        {user[field] || "-"}
      </span>
    );
  }

  /*
  ==================================================
  RENDER ROLE CELL
  ==================================================
  */

  function renderRoleCell(user) {
    const isEditing = editing?.id === user.id && editing?.field === "role";

    if (isEditing) {
      return (
        <select
          autoFocus
          defaultValue={user.role}
          onBlur={(event) => inline(user, "role", event.target.value)}
          onChange={(event) => inline(user, "role", event.target.value)}
        >
          <option value="ADMIN">ADMIN</option>

          <option value="USER">USER</option>
        </select>
      );
    }

    return (
      <span
        onDoubleClick={() => startEditing(user.id, "role")}
        title="Double-click to edit"
        style={{
          cursor: "pointer",
        }}
      >
        {user.role}
      </span>
    );
  }

  /*
  ==================================================
  RENDER STATUS CELL
  ==================================================
  */

  function renderStatusCell(user) {
    const isEditing = editing?.id === user.id && editing?.field === "status";

    if (isEditing) {
      return (
        <select
          autoFocus
          defaultValue={user.status}
          onBlur={(event) => inline(user, "status", event.target.value)}
          onChange={(event) => inline(user, "status", event.target.value)}
        >
          <option value="ACTIVE">ACTIVE</option>

          <option value="INACTIVE">INACTIVE</option>
        </select>
      );
    }

    return (
      <span
        onDoubleClick={() => startEditing(user.id, "status")}
        title="Double-click to edit"
        style={{
          cursor: "pointer",
        }}
      >
        {user.status}
      </span>
    );
  }

  /*
  ==================================================
  RENDER
  ==================================================
  */

  return (
    <>
      {/* ============================================
          TOOLBAR
          ============================================ */}

      <div className="toolbar">
        <h1>Users</h1>

        <Link className="button" to="/admin/users/new">
          Create user
        </Link>
      </div>

      {/* ============================================
          FILTERS
          ============================================ */}

      <div className="filters">
        <input
          placeholder="Search"
          value={q.search}
          onChange={(event) =>
            setQ({
              ...q,
              page: 1,
              search: event.target.value,
            })
          }
        />

        <select
          value={q.role}
          onChange={(event) =>
            setQ({
              ...q,
              page: 1,
              role: event.target.value,
            })
          }
        >
          <option value="">All roles</option>

          <option value="ADMIN">ADMIN</option>

          <option value="USER">USER</option>
        </select>

        <select
          value={q.status}
          onChange={(event) =>
            setQ({
              ...q,
              page: 1,
              status: event.target.value,
            })
          }
        >
          <option value="">All status</option>

          <option value="ACTIVE">ACTIVE</option>

          <option value="INACTIVE">INACTIVE</option>
        </select>

        <input
          placeholder="Department"
          value={q.department}
          onChange={(event) =>
            setQ({
              ...q,
              page: 1,
              department: event.target.value,
            })
          }
        />
      </div>

      {/* ============================================
          BULK ACTION BAR
          ============================================ */}

      {selected.size > 0 && (
        <div className="bulkbar">
          Selected: {selected.size}
          <button className="danger" onClick={askBulk}>
            Bulk Delete
          </button>
        </div>
      )}

      {/* ============================================
          TABLE
          ============================================ */}

      <div className="card tablewrap">
        {loading ? (
          <p>Loading...</p>
        ) : !data?.users?.length ? (
          <p>Empty</p>
        ) : (
          <table>
            <thead>
              <tr>
                {/* SELECT ALL */}

                <th>
                  <input
                    type="checkbox"
                    checked={all}
                    onChange={() => (all ? clear() : selectAll(ids))}
                  />
                </th>

                {/* FIRST NAME */}

                <th onClick={() => sortBy("firstName")}>First Name</th>

                {/* LAST NAME */}

                <th onClick={() => sortBy("lastName")}>Last Name</th>

                {/* EMAIL */}

                <th onClick={() => sortBy("email")}>Email</th>

                {/* ROLE */}

                <th onClick={() => sortBy("role")}>Role</th>

                {/* STATUS */}

                <th onClick={() => sortBy("status")}>Status</th>

                {/* DEPARTMENT */}

                <th onClick={() => sortBy("department")}>Department</th>

                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {data.users.map((user) => (
                <tr key={user.id}>
                  {/* CHECKBOX */}

                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(user.id)}
                      onChange={() => toggle(user.id)}
                    />
                  </td>

                  {/* FIRST NAME */}

                  <td>{renderTextCell(user, "firstName")}</td>

                  {/* LAST NAME */}

                  <td>{renderTextCell(user, "lastName")}</td>

                  {/* EMAIL */}

                  <td>{renderTextCell(user, "email")}</td>

                  {/* ROLE */}

                  <td>{renderRoleCell(user)}</td>

                  {/* STATUS */}

                  <td>{renderStatusCell(user)}</td>

                  {/* DEPARTMENT */}

                  <td>{user.department || "-"}</td>

                  {/* ACTIONS */}

                  <td>
                    <Link
                      className="button"
                      to={`/admin/users/${user.id}/edit`}
                    >
                      Edit
                    </Link>

                    <button onClick={() => ask(user.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* ============================================
            PAGINATION
            ============================================ */}

        <div className="pagination">
          <button
            disabled={q.page <= 1}
            onClick={() =>
              setQ({
                ...q,
                page: q.page - 1,
              })
            }
          >
            Prev
          </button>

          <span>
            {data?.pagination?.page || q.page} /{" "}
            {data?.pagination?.totalPages || 1}
          </span>

          <button
            disabled={q.page >= (data?.pagination?.totalPages || 1)}
            onClick={() =>
              setQ({
                ...q,
                page: q.page + 1,
              })
            }
          >
            Next
          </button>
        </div>
      </div>

      {/* ============================================
          DELETE CONFIRMATION MODAL
          ============================================ */}

      <ConfirmModal
        open={!!confirm}
        message={
          confirm?.type === "bulk"
            ? `Delete ${confirm.ids.length} selected users?`
            : "Delete this user?"
        }
        loading={confirmLoading}
        onConfirm={execute}
        onCancel={() => !confirmLoading && setConfirm(null)}
      />
    </>
  );
}

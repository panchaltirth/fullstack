import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  bulkDeleteUsers,
} from "../services/user.service";
import ConfirmModal from "../components/ConfirmModal";
import { useToast } from "../context/ToastContext";
import { validateUpdateUser } from "../validators/user.validator";

import useUserTableStore from "../store/useUserTableStore";
import useDebounce from "../hooks/useDebounce";

function Users() {
  const {
    query,
    setQuery,
    resetQuery,

    selectedUserIds,
    setSelectedUserIds,
    toggleUserSelection,
    clearSelection,

    editingCell,
    setEditingCell,
    clearEditingCell,
  } = useUserTableStore();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState(query.search);

  const [savingCell, setSavingCell] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 300);

  /**
   * --------------------------------------------------
   * DEBOUNCED SEARCH
   * --------------------------------------------------
   *
   * User types:
   *
   * j
   * jo
   * joh
   * john
   *
   * We don't make four API requests.
   *
   * After 300ms without another keystroke,
   * Zustand query.search is updated.
   */
  useEffect(() => {
    if (debouncedSearch === query.search) {
      return;
    }

    setQuery({
      search: debouncedSearch,
      page: 1,
    });
  }, [debouncedSearch, query.search, setQuery]);

  /**
   * --------------------------------------------------
   * LOAD USERS
   * --------------------------------------------------
   *
   * Any change to:
   *
   * page
   * limit
   * search
   * role
   * status
   * department
   * sortBy
   * sortOrder
   *
   * causes a new server-side request.
   */
  useEffect(() => {
    let mounted = true;

    async function loadUsers() {
      try {
        setIsLoading(true);
        setError("");

        const result = await getUsers(query);

        if (!mounted) {
          return;
        }

        setUsers(result.users || []);

        setTotal(result.total || 0);

        setTotalPages(result.totalPages || 0);
      } catch (error) {
        if (!mounted) {
          return;
        }

        setError(error.response?.data?.message || "Failed to load users.");
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      mounted = false;
    };
  }, [query]);

  /**
   * IDs of users currently displayed
   * on this page.
   */
  const currentPageUserIds = useMemo(
    () => users.map((user) => user.id),
    [users],
  );

  /**
   * --------------------------------------------------
   * SELECT ALL STATE
   * --------------------------------------------------
   */
  const allCurrentPageSelected =
    users.length > 0 &&
    users.every((user) => selectedUserIds.includes(user.id));

  const someCurrentPageSelected = users.some((user) =>
    selectedUserIds.includes(user.id),
  );

  function handleSelectAll(event) {
    event.stopPropagation();

    if (allCurrentPageSelected) {
      setSelectedUserIds(
        selectedUserIds.filter((id) => !currentPageUserIds.includes(id)),
      );

      return;
    }

    setSelectedUserIds([
      ...new Set([...selectedUserIds, ...currentPageUserIds]),
    ]);
  }

  /**
   * --------------------------------------------------
   * FILTERS
   * --------------------------------------------------
   */
  function handleSearchChange(event) {
    setSearchInput(event.target.value);
  }

  function handleRoleChange(event) {
    setQuery({
      role: event.target.value,
      page: 1,
    });

    clearSelection();
  }

  function handleStatusChange(event) {
    setQuery({
      status: event.target.value,
      page: 1,
    });

    clearSelection();
  }

  function handleDepartmentChange(event) {
    setQuery({
      department: event.target.value,
      page: 1,
    });

    clearSelection();
  }

  /**
   * --------------------------------------------------
   * SORTING
   * --------------------------------------------------
   */
  function handleSort(column) {
    if (query.sortBy === column) {
      setQuery({
        sortOrder: query.sortOrder === "asc" ? "desc" : "asc",
        page: 1,
      });

      return;
    }

    setQuery({
      sortBy: column,
      sortOrder: "asc",
      page: 1,
    });
  }

  /**
   * --------------------------------------------------
   * PAGINATION
   * --------------------------------------------------
   */
  function handlePageSizeChange(event) {
    setQuery({
      limit: Number(event.target.value),
      page: 1,
    });

    clearSelection();
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages) {
      return;
    }

    setQuery({
      page,
    });

    clearSelection();
  }

  /**
   * --------------------------------------------------
   * RESET
   * --------------------------------------------------
   */
  function handleResetFilters() {
    setSearchInput("");

    resetQuery();

    clearSelection();

    clearEditingCell();
  }

  /**
   * --------------------------------------------------
   * DELETE ONE USER
   * --------------------------------------------------
   */
  async function handleDelete(user) {
    const confirmed = window.confirm(
      `Delete ${user.firstName} ${user.lastName}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await deleteUser(user.id);

      setUsers((current) => current.filter((item) => item.id !== user.id));

      clearSelection();

      /**
       * Reload server-side count/pagination.
       */
      setQuery({
        page: 1,
      });
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete user.");
    }
  }

  /**
   * --------------------------------------------------
   * BULK DELETE
   * --------------------------------------------------
   */
  async function handleBulkDelete() {
    if (selectedUserIds.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${selectedUserIds.length} selected user(s)?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await bulkDeleteUsers(selectedUserIds);

      setUsers((current) =>
        current.filter((user) => !selectedUserIds.includes(user.id)),
      );

      clearSelection();

      setQuery({
        page: 1,
      });
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to delete selected users.",
      );
    }
  }

  /**
   * --------------------------------------------------
   * INLINE EDITING
   * --------------------------------------------------
   *
   * Double-click an editable cell.
   */
  function startInlineEdit(user, field) {
    setEditingCell({
      userId: user.id,
      field,
      value: user[field] ?? "",
    });
  }

  function cancelInlineEdit() {
    clearEditingCell();
  }

  function updateEditingValue(value) {
    if (!editingCell) {
      return;
    }

    setEditingCell({
      ...editingCell,
      value,
    });
  }

  /**
   * --------------------------------------------------
   * INLINE EDIT KEYBOARD HANDLING
   * --------------------------------------------------
   *
   * Enter = save
   * Escape = cancel
   */
  function handleEditorKeyDown(event, user) {
    if (event.key === "Escape") {
      event.preventDefault();

      cancelInlineEdit();

      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      saveInlineEdit(user, editingCell);
    }
  }

  /**
   * --------------------------------------------------
   * INLINE EDIT SAVE
   * --------------------------------------------------
   *
   * IMPORTANT:
   *
   * 1. Fetch latest user.
   * 2. Get current version.
   * 3. Build complete PATCH body.
   * 4. Validate with Joi.
   * 5. Send PATCH.
   * 6. Backend checks version.
   * 7. Handle 409 conflict.
   */
  async function saveInlineEdit(user, cell) {
    if (!cell || savingCell) {
      return;
    }

    /**
     * Don't make an API request when
     * the value wasn't actually changed.
     */
    const originalValue = user[cell.field] ?? "";

    if (String(originalValue) === String(cell.value)) {
      clearEditingCell();

      return;
    }

    try {
      setSavingCell(true);
      setError("");

      /**
       * Get the latest record.
       *
       * This is important because another
       * admin may have changed the user
       * since the table was loaded.
       */
      const latestUser = await getUserById(user.id);

      /**
       * Build COMPLETE update payload.
       *
       * The backend update endpoint expects
       * the complete user update structure.
       */
      const updatedUser = {
        firstName:
          cell.field === "firstName" ? cell.value : latestUser.firstName,

        lastName: cell.field === "lastName" ? cell.value : latestUser.lastName,

        email: cell.field === "email" ? cell.value : latestUser.email,

        phone: latestUser.phone || "",

        role: cell.field === "role" ? cell.value : latestUser.role,

        status: cell.field === "status" ? cell.value : latestUser.status,

        department:
          cell.field === "department"
            ? cell.value
            : latestUser.department || "",

        gender: latestUser.gender || "",

        dob: latestUser.dob || "",

        employmentType: latestUser.employmentType,

        contractStartDate: latestUser.contractStartDate || "",

        contractEndDate: latestUser.contractEndDate || "",

        version: latestUser.version,
      };

      /**
       * FRONTEND VALIDATION
       */
      const { error: validationError, value: validatedValue } =
        validateUpdateUser(updatedUser);

      if (validationError) {
        setError(
          validationError.details.map((detail) => detail.message).join(", "),
        );

        return;
      }

      /**
       * BACKEND UPDATE
       *
       * The version is included.
       */
      const savedUser = await updateUser(user.id, validatedValue);

      /**
       * Update only this row.
       */
      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? {
                ...item,
                ...savedUser,
              }
            : item,
        ),
      );

      clearEditingCell();
    } catch (error) {
      /**
       * Optimistic locking conflict.
       */
      if (error.response?.status === 409) {
        clearEditingCell();

        setError(
          "This user was modified by another request. The latest data has been loaded. Please edit again.",
        );

        /**
         * Force the table to fetch the latest
         * server state.
         *
         * Changing the query object is what
         * triggers the Users useEffect.
         */
        setQuery({
          page: query.page,
        });

        return;
      }

      setError(error.response?.data?.message || "Failed to update user.");
    } finally {
      setSavingCell(false);
    }
  }

  /**
   * --------------------------------------------------
   * SORTABLE HEADER
   * --------------------------------------------------
   */
  function renderSortableHeader(label, field) {
    const active = query.sortBy === field;

    return (
      <button
        type="button"
        onClick={() => handleSort(field)}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          fontWeight: "600",
          padding: 0,
        }}
      >
        {label}

        {active && (query.sortOrder === "asc" ? " ↑" : " ↓")}
      </button>
    );
  }

  /**
   * --------------------------------------------------
   * RENDER TABLE CELL
   * --------------------------------------------------
   */
  function renderCell(user, field) {
    const isEditing =
      editingCell?.userId === user.id && editingCell?.field === field;

    /**
     * Normal display.
     */
    if (!isEditing) {
      const value = user[field] ?? "-";

      return (
        <span
          onDoubleClick={(event) => {
            event.stopPropagation();

            startInlineEdit(user, field);
          }}
          title="Double-click to edit"
          style={{
            cursor: "text",
          }}
        >
          {value}
        </span>
      );
    }

    /**
     * Select editor for role/status.
     */
    if (field === "role" || field === "status") {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <select
            autoFocus
            value={editingCell.value}
            disabled={savingCell}
            onChange={(event) => updateEditingValue(event.target.value)}
            onKeyDown={(event) => handleEditorKeyDown(event, user)}
          >
            {field === "role" ? (
              <>
                <option value="ADMIN">ADMIN</option>

                <option value="USER">USER</option>
              </>
            ) : (
              <>
                <option value="ACTIVE">ACTIVE</option>

                <option value="INACTIVE">INACTIVE</option>
              </>
            )}
          </select>

          <button
            type="button"
            disabled={savingCell}
            onClick={() => saveInlineEdit(user, editingCell)}
            title="Save"
          >
            ✓
          </button>

          <button
            type="button"
            disabled={savingCell}
            onClick={cancelInlineEdit}
            title="Cancel"
          >
            ×
          </button>
        </div>
      );
    }

    /**
     * Text editor.
     */
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <input
          autoFocus
          value={editingCell.value}
          disabled={savingCell}
          onChange={(event) => updateEditingValue(event.target.value)}
          onKeyDown={(event) => handleEditorKeyDown(event, user)}
        />

        <button
          type="button"
          disabled={savingCell}
          onClick={() => saveInlineEdit(user, editingCell)}
          title="Save"
        >
          ✓
        </button>

        <button
          type="button"
          disabled={savingCell}
          onClick={cancelInlineEdit}
          title="Cancel"
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1>Users</h1>

          <p>Manage users, roles, status and departments.</p>
        </div>

        <Link to="/admin/users/new">
          <button type="button">Add User</button>
        </Link>
      </div>

      {/* FILTERS */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "2fr repeat(3, 1fr) auto",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <input
          type="search"
          placeholder="Search name or email..."
          value={searchInput}
          onChange={handleSearchChange}
        />

        <select value={query.role} onChange={handleRoleChange}>
          <option value="">All roles</option>

          <option value="ADMIN">Admin</option>

          <option value="USER">User</option>
        </select>

        <select value={query.status} onChange={handleStatusChange}>
          <option value="">All statuses</option>

          <option value="ACTIVE">Active</option>

          <option value="INACTIVE">Inactive</option>
        </select>

        <input
          type="text"
          placeholder="Department"
          value={query.department}
          onChange={handleDepartmentChange}
        />

        <button type="button" onClick={handleResetFilters}>
          Reset
        </button>
      </section>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "16px",
            border: "1px solid #dc2626",
            borderRadius: "8px",
          }}
        >
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            style={{
              marginLeft: "12px",
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* BULK ACTIONS */}
      {selectedUserIds.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <strong>{selectedUserIds.length} selected</strong>

          <button type="button" onClick={handleBulkDelete}>
            Delete selected
          </button>

          <button type="button" onClick={clearSelection}>
            Clear selection
          </button>
        </div>
      )}

      {/* TABLE */}
      <div
        style={{
          overflowX: "auto",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th style={cellStyle}>
                <input
                  type="checkbox"
                  checked={allCurrentPageSelected}
                  ref={(element) => {
                    if (element) {
                      element.indeterminate =
                        !allCurrentPageSelected && someCurrentPageSelected;
                    }
                  }}
                  onChange={handleSelectAll}
                  onClick={(event) => event.stopPropagation()}
                />
              </th>

              <th style={cellStyle}>
                {renderSortableHeader("First name", "firstName")}
              </th>

              <th style={cellStyle}>
                {renderSortableHeader("Last name", "lastName")}
              </th>

              <th style={cellStyle}>
                {renderSortableHeader("Email", "email")}
              </th>

              <th style={cellStyle}>{renderSortableHeader("Role", "role")}</th>

              <th style={cellStyle}>
                {renderSortableHeader("Status", "status")}
              </th>

              <th style={cellStyle}>
                {renderSortableHeader("Department", "department")}
              </th>

              <th style={cellStyle}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan="8"
                  style={{
                    ...cellStyle,
                    textAlign: "center",
                  }}
                >
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan="8"
                  style={{
                    ...cellStyle,
                    textAlign: "center",
                  }}
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  {/* CHECKBOX */}
                  <td style={cellStyle}>
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(user.id)}
                      onChange={() => toggleUserSelection(user.id)}
                      onClick={(event) => event.stopPropagation()}
                    />
                  </td>

                  {/* FIRST NAME */}
                  <td style={cellStyle}>{renderCell(user, "firstName")}</td>

                  {/* LAST NAME */}
                  <td style={cellStyle}>{renderCell(user, "lastName")}</td>

                  {/* EMAIL */}
                  <td style={cellStyle}>{renderCell(user, "email")}</td>

                  {/* ROLE */}
                  <td style={cellStyle}>{renderCell(user, "role")}</td>

                  {/* STATUS */}
                  <td style={cellStyle}>{renderCell(user, "status")}</td>

                  {/* DEPARTMENT */}
                  <td style={cellStyle}>{renderCell(user, "department")}</td>

                  {/* ACTIONS */}
                  <td style={cellStyle}>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                      }}
                    >
                      <Link
                        to={`/admin/users/${user.id}/edit`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();

                          handleDelete(user);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "20px",
        }}
      >
        <div>
          <span>Total: {total}</span>

          <select
            value={query.limit}
            onChange={handlePageSizeChange}
            style={{
              marginLeft: "12px",
            }}
          >
            <option value="10">10 / page</option>

            <option value="20">20 / page</option>

            <option value="50">50 / page</option>

            <option value="100">100 / page</option>
          </select>
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            disabled={query.page <= 1}
            onClick={() => handlePageChange(query.page - 1)}
          >
            Previous
          </button>

          <span>
            Page {query.page} of {totalPages || 1}
          </span>

          <button
            type="button"
            disabled={query.page >= totalPages || totalPages === 0}
            onClick={() => handlePageChange(query.page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

const cellStyle = {
  padding: "12px",
  textAlign: "left",
  borderBottom: "1px solid #ddd",
};

export default Users;

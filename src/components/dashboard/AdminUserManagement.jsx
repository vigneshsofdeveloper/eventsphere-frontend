import { useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import "./AdminUserManagement.css";

function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Custom confirmation modal
  const [selectedUser, setSelectedUser] = useState(null);

  // Success notification
  const [notification, setNotification] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Unable to load users:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load users. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Clear success notification automatically
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // Search users
  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return users;

    return users.filter(
      (user) =>
        user.fullName?.toLowerCase().includes(keyword) ||
        user.email?.toLowerCase().includes(keyword) ||
        user.roles?.some((role) => role.toLowerCase().includes(keyword)),
    );
  }, [users, search]);

  // Open confirmation modal
  const handleStatusChange = (user) => {
    setSelectedUser(user);
    setError("");
  };

  // Confirm activation or deactivation
  const confirmStatusChange = async () => {
    if (!selectedUser) return;

    const user = selectedUser;
    const nextStatus = !user.enabled;

    try {
      setUpdatingId(user.id);
      setError("");

      const response = await api.put(`/admin/users/${user.id}/status`, {
        enabled: nextStatus,
      });

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id ? response.data : item,
        ),
      );

      setSelectedUser(null);

      setNotification(
        `${user.fullName} has been ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`,
      );
    } catch (err) {
      console.error("Unable to update user status:", err);

      setError(err.response?.data?.message || "Unable to update user status.");

      setSelectedUser(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = users.filter((user) => user.enabled).length;

  const inactiveCount = users.length - activeCount;

  const isActivating = selectedUser ? !selectedUser.enabled : false;

  return (
    <section className="admin-users-page">
      {/* Header */}
      <div className="admin-users-header">
        <div>
          <span className="admin-users-eyebrow">ADMINISTRATION</span>

          <h1>User Management</h1>

          <p>Manage registered EventSphere users and account status.</p>
        </div>

        <button
          type="button"
          className="admin-users-refresh"
          onClick={fetchUsers}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-users-stats">
        <div className="admin-users-stat-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </div>

        <div className="admin-users-stat-card">
          <span>Active Users</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="admin-users-stat-card">
          <span>Inactive Users</span>
          <strong>{inactiveCount}</strong>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-users-toolbar">
        <div>
          <h2>Registered Users</h2>
          <p>{filteredUsers.length} users found</p>
        </div>

        <input
          type="search"
          placeholder="Search name, email or role..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search users"
        />
      </div>

      {/* Error */}
      {error && <div className="admin-users-error">{error}</div>}

      {/* Success notification */}
      {notification && (
        <div className="admin-user-success-toast">
          <span className="admin-user-toast-icon">✓</span>
          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* User table */}
      {loading ?
        <div className="admin-users-message">Loading users...</div>
      : filteredUsers.length === 0 ?
        <div className="admin-users-message">No users found.</div>
      : <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="admin-user-name">
                      <div className="admin-user-avatar">
                        {user.fullName?.charAt(0).toUpperCase() || "U"}
                      </div>

                      <div>
                        <strong>{user.fullName}</strong>
                        <small>ID: {user.id}</small>
                      </div>
                    </div>
                  </td>

                  <td>{user.email}</td>

                  <td>{user.phoneNumber || "—"}</td>

                  <td>
                    <div className="admin-user-roles">
                      {(user.roles || []).map((role) => (
                        <span key={role} className="admin-user-role">
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td>
                    <span
                      className={`admin-user-status ${
                        user.enabled ? "active" : "inactive"
                      }`}
                    >
                      {user.enabled ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={`admin-user-action ${
                        user.enabled ? "deactivate" : "activate"
                      }`}
                      onClick={() => handleStatusChange(user)}
                      disabled={updatingId === user.id}
                    >
                      {updatingId === user.id ?
                        "Updating..."
                      : user.enabled ?
                        "Deactivate"
                      : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }

      {/* Custom confirmation modal */}
      {selectedUser && (
        <div
          className="admin-user-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedUser(null);
            }
          }}
        >
          <div
            className="admin-user-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-user-modal-title"
          >
            <div
              className={`admin-user-modal-icon ${
                isActivating ? "activate" : "deactivate"
              }`}
            >
              {isActivating ? "✓" : "!"}
            </div>

            <h2 id="admin-user-modal-title">
              {isActivating ? "Activate User?" : "Deactivate User?"}
            </h2>

            <p>
              Are you sure you want to{" "}
              {isActivating ? "activate" : "deactivate"}{" "}
              <strong>{selectedUser.fullName}</strong>?
            </p>

            <div className="admin-user-modal-details">
              <span>User email</span>
              <strong>{selectedUser.email}</strong>
            </div>

            <p className="admin-user-modal-warning">
              {isActivating ?
                "This user will be able to access their EventSphere account again."
              : "This user will no longer be able to access their EventSphere account until reactivated."
              }
            </p>

            <div className="admin-user-modal-actions">
              <button
                type="button"
                className="admin-user-modal-cancel"
                onClick={() => setSelectedUser(null)}
                disabled={updatingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`admin-user-modal-confirm ${
                  isActivating ? "activate" : "deactivate"
                }`}
                onClick={confirmStatusChange}
                disabled={updatingId !== null}
              >
                {updatingId === selectedUser.id ?
                  "Updating..."
                : isActivating ?
                  "Yes, Activate"
                : "Yes, Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminUserManagement;

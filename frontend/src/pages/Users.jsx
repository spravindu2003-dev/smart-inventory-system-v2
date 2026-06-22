import { useEffect, useState, useCallback } from "react";
import { usersApi } from "../api/users";
import { authApi } from "../api/auth";
import { useToast } from "../context/ToastContext";
import "../styles/Users.css";

const ROLES = ["owner", "manager", "cashier"];

const ROLE_BADGES = {
  owner: { label: "Owner", color: "#f59e0b" },
  manager: { label: "Manager", color: "#8b5cf6" },
  cashier: { label: "Cashier", color: "#3b82f6" },
};

const STATUS_BADGES = {
  true: { label: "Active", color: "#22c55e" },
  false: { label: "Inactive", color: "#ef4444" },
};

function Users() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "cashier",
  });

  const [editData, setEditData] = useState({
    username: "",
    email: "",
    role: "cashier",
  });

  const [resetPassword, setResetPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const res = await usersApi.list();
      setUsers(res.data.users);
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to load users";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleCreate = async () => {
    if (!formData.username || !formData.email || !formData.password) {
      showToast("Username, email, and password are required", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.register(formData);
      showToast("User created successfully", "success");
      setShowCreateModal(false);
      setFormData({ username: "", email: "", password: "", role: "cashier" });
      loadUsers();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to create user";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setEditData({ username: user.username, email: user.email, role: user.role });
    setShowEditModal(true);
  };

  const handleEdit = async () => {
    if (!editData.username || !editData.email) {
      showToast("Username and email are required", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await usersApi.update(selectedUser.id, editData);
      showToast("User updated successfully", "success");
      setShowEditModal(false);
      setSelectedUser(null);
      loadUsers();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to update user";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openReset = (user) => {
    setSelectedUser(user);
    setResetPassword("");
    setShowResetModal(true);
  };

  const handleResetPassword = async () => {
    if (!resetPassword || resetPassword.length < 6) {
      showToast("Password must be at least 6 characters", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await usersApi.update(selectedUser.id, { password: resetPassword });
      showToast("Password reset successfully", "success");
      setShowResetModal(false);
      setSelectedUser(null);
      setResetPassword("");
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to reset password";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (user) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} "${user.username}"?`)) return;
    try {
      await usersApi.update(user.id, { isActive: !user.isActive });
      showToast(`User ${action}d successfully`, "success");
      loadUsers();
    } catch (err) {
      const msg = err.response?.data?.error || `Failed to ${action} user`;
      showToast(msg, "error");
    }
  };

  const handleRemove = async (user) => {
    if (!window.confirm(`Are you sure you want to deactivate "${user.username}"? This can be reversed.`)) return;
    try {
      await usersApi.remove(user.id);
      showToast("User deactivated successfully", "success");
      loadUsers();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to deactivate user";
      showToast(msg, "error");
    }
  };

  return (
    <main className="users-page">
      <div className="users-header">
        <div>
          <h2>User Management</h2>
          <p className="users-subtitle">Manage system users and roles</p>
        </div>
        <button className="users-create-btn" onClick={() => setShowCreateModal(true)}>
          + Create User
        </button>
      </div>

      {error && (
        <div className="users-error">
          <span>{error}</span>
          <button onClick={() => { setError(""); loadUsers(); }}>Retry</button>
        </div>
      )}

      <div className="users-toolbar">
        <input
          className="users-search"
          placeholder="Search by username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="users-role-filters">
          <button
            className={`users-role-btn ${roleFilter === "all" ? "active" : ""}`}
            onClick={() => setRoleFilter("all")}
          >
            All
          </button>
          {ROLES.map((role) => (
            <button
              key={role}
              className={`users-role-btn ${roleFilter === role ? "active" : ""}`}
              onClick={() => setRoleFilter(role)}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="users-table-wrap">
        <table className="users-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j}><div className="skeleton skeleton-text" style={{ width: j === 5 ? "60%" : "40%" }} /></td>
                  ))}
                </tr>
              ))
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="users-empty">No users found</td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const roleBadge = ROLE_BADGES[user.role] || { label: user.role, color: "#666" };
                const statusBadge = STATUS_BADGES[user.isActive] || STATUS_BADGES.true;
                return (
                  <tr key={user.id} className="users-row">
                    <td className="users-cell">
                      <div className="users-name-cell">
                        <div className="users-avatar">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <span>{user.username}</span>
                      </div>
                    </td>
                    <td className="users-cell">{user.email}</td>
                    <td className="users-cell">
                      <span className="users-role-badge" style={{ background: roleBadge.color }}>
                        {roleBadge.label}
                      </span>
                    </td>
                    <td className="users-cell">
                      <span className="users-status-badge" style={{ background: statusBadge.color }}>
                        {statusBadge.label}
                      </span>
                    </td>
                    <td className="users-cell users-date">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="users-cell">
                      <div className="users-actions">
                        <button className="users-action-btn edit" onClick={() => openEdit(user)} title="Edit user">
                          Edit
                        </button>
                        <button className="users-action-btn reset" onClick={() => openReset(user)} title="Reset password">
                          Reset PW
                        </button>
                        <button
                          className={`users-action-btn ${user.isActive ? "deactivate" : "activate"}`}
                          onClick={() => handleToggleActive(user)}
                          title={user.isActive ? "Deactivate user" : "Activate user"}
                        >
                          {user.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="users-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="users-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create User</h3>
            <div className="users-modal-form">
              <label>Username</label>
              <input value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} placeholder="Username" />
              <label>Email</label>
              <input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email" type="email" />
              <label>Password</label>
              <input value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="Password" type="password" />
              <label>Role</label>
              <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                <option value="cashier">Cashier</option>
                <option value="manager">Manager</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div className="users-modal-actions">
              <button className="users-modal-cancel" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="users-modal-confirm" onClick={handleCreate} disabled={submitting}>
                {submitting ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="users-modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="users-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Edit User — {selectedUser?.username}</h3>
            <div className="users-modal-form">
              <label>Username</label>
              <input value={editData.username} onChange={(e) => setEditData({ ...editData, username: e.target.value })} placeholder="Username" />
              <label>Email</label>
              <input value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" type="email" />
              <label>Role</label>
              <select value={editData.role} onChange={(e) => setEditData({ ...editData, role: e.target.value })}>
                <option value="cashier">Cashier</option>
                <option value="manager">Manager</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div className="users-modal-actions">
              <button className="users-modal-cancel" onClick={() => setShowEditModal(false)}>Cancel</button>
              <button className="users-modal-confirm" onClick={handleEdit} disabled={submitting}>
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showResetModal && (
        <div className="users-modal-overlay" onClick={() => setShowResetModal(false)}>
          <div className="users-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Reset Password — {selectedUser?.username}</h3>
            <div className="users-modal-form">
              <label>New Password</label>
              <input value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="Enter new password (min 6 chars)" type="password" />
            </div>
            <div className="users-modal-actions">
              <button className="users-modal-cancel" onClick={() => setShowResetModal(false)}>Cancel</button>
              <button className="users-modal-confirm" onClick={handleResetPassword} disabled={submitting || resetPassword.length < 6}>
                {submitting ? "Resetting..." : "Reset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Users;

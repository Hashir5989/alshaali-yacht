"use client";

import { useState } from "react";
import {
  UserPlus,
  Edit3,
  Trash2,
  Shield,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const EMPTY_CREATE = {
  name: "",
  email: "",
  password: "",
  roleName: "EDITOR",
  isActive: true,
};

export default function UsersManagerClient({
  currentUser,
  initialUsers,
  roles,
}) {
  const [users, setUsers] = useState(initialUsers);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_CREATE);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const reloadUsers = async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_CREATE);
    setCreating(true);
    setFeedback({ type: "", message: "" });
  };

  const openEdit = (u) => {
    setCreating(false);
    setEditing(u);
    setForm({
      name: u.name || "",
      email: u.email || "",
      password: "",
      roleName: u.role || "EDITOR",
      isActive: u.isActive,
    });
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      if (editing) {
        const payload = {
          name: form.name,
          email: form.email,
          roleName: form.roleName,
          isActive: form.isActive,
          ...(form.password.trim() ? { newPassword: form.password } : {}),
        };
        const res = await fetch(`/api/admin/users/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "error", message: data.error || "Update failed." });
        } else {
          setEditing(null);
          await reloadUsers();
          setFeedback({
            type: "success",
            message: `Updated user "${data.user.name}".`,
          });
        }
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            roleName: form.roleName,
            isActive: form.isActive,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "error", message: data.error || "Create failed." });
        } else {
          setCreating(false);
          await reloadUsers();
          setFeedback({
            type: "success",
            message: `Created user "${data.user.name}" (${data.user.role}).`,
          });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (u) => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Status change blocked." });
      } else {
        await reloadUsers();
        setFeedback({
          type: "success",
          message: `User "${u.name}" is now ${data.user.isActive ? "active" : "inactive"}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (u) => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete blocked." });
      } else {
        await reloadUsers();
        setFeedback({ type: "success", message: `Deleted user "${u.name}".` });
      }
    } finally {
      setBusy(false);
    }
  };

  const isModalOpen = creating || Boolean(editing);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            RBAC Administration
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            User & Role Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add Admin User</span>
        </button>
      </div>

      {feedback.message && (
        <div
          role="status"
          className={`p-3.5 text-xs flex items-center gap-2 border ${
            feedback.type === "error"
              ? "bg-[#202020] text-white border-[#202020]"
              : "bg-white text-[#202020] border-[#202020]"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Role Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((r) => (
          <div key={r.id} className="bg-white border border-[#E5E5E5] p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                <Shield className="w-3.5 h-3.5" />
                {r.name}
              </span>
              <span className="text-[11px] font-mono text-[#777777]">
                {r._count?.rolePermissions ?? 0} perms
              </span>
            </div>
            <p className="text-xs text-[#777777] mt-2">{r.description}</p>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#E5E5E5] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#F4F4F2] text-[10px] uppercase tracking-wider text-[#777777]">
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Last Login</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              return (
                <tr key={u.id} className="border-b border-[#E5E5E5]">
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-[#202020] block">
                      {u.name} {isSelf && "(You)"}
                    </span>
                    <span className="text-[#777777]">{u.email}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono">{u.role}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                        u.isActive
                          ? "bg-[#202020] text-white border-[#202020]"
                          : "bg-[#F4F4F2] text-[#777777] border-[#E5E5E5]"
                      }`}
                    >
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#777777]">
                    {u.lastLoginAt
                      ? new Date(u.lastLoginAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020]"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy || isSelf}
                        onClick={() => handleToggleActive(u)}
                        className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] disabled:opacity-40"
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        disabled={busy || isSelf}
                        onClick={() => handleDelete(u)}
                        className="p-1.5 border border-[#E5E5E5] hover:border-[#202020] disabled:opacity-40"
                        aria-label={`Delete ${u.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5E5E5] w-full max-w-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                {editing ? `Edit User: ${editing.name}` : "Create Admin User"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="p-1.5 border border-[#E5E5E5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                {editing
                  ? "New Password (leave blank to keep current)"
                  : "Password (min 10 characters)"}
              </label>
              <input
                type="password"
                required={!editing}
                minLength={editing ? undefined : 10}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Assigned Role
                </label>
                <select
                  value={form.roleName}
                  disabled={editing?.id === currentUser.id}
                  onChange={(e) =>
                    setForm({ ...form, roleName: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm disabled:bg-[#F4F4F2]"
                >
                  <option value="EDITOR">EDITOR</option>
                  <option value="ADMIN">ADMIN</option>
                  {currentUser.role === "SUPER_ADMIN" && (
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  )}
                </select>
              </div>
              <label className="inline-flex items-center gap-2 text-xs pt-4">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  disabled={editing?.id === currentUser.id}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                <span>Account Active</span>
              </label>
            </div>

            <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="px-4 py-2 border border-[#E5E5E5] text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 bg-[#202020] text-white px-5 py-2 text-xs uppercase tracking-wider"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{editing ? "Save User" : "Create User"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

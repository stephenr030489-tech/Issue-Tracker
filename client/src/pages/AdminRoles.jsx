import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

const PERMISSION_LABELS = {
  manage_users: "Manage members",
  manage_roles: "Manage roles & permissions",
  manage_groups: "Manage groups",
  manage_projects: "Manage projects",
  manage_integrations: "Manage integrations",
  create_issue: "Create issues",
  edit_any_issue: "Edit any issue",
  delete_issue: "Delete issues",
  comment: "Comment on issues",
};

export default function AdminRoles() {
  const { token } = useAuth();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");

  function load() {
    api.listRoles(token).then((d) => setRoles(d.roles));
    api.listPermissions(token).then((d) => setPermissions(d.permissions));
  }

  useEffect(load, [token]);

  function togglePermission(list, perm, setter) {
    setter(list.includes(perm) ? list.filter((p) => p !== perm) : [...list, perm]);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.addRole(token, { name, permissions: selected });
      setName("");
      setSelected([]);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateRolePermissions(role, perm) {
    const next = role.permissions.includes(perm)
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    await api.updateRole(token, role.id, { permissions: next });
    load();
  }

  async function removeRole(role) {
    if (!confirm(`Delete role "${role.name}"? Members with only this role will lose its permissions.`)) return;
    await api.deleteRole(token, role.id);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Roles & permissions</h1>
          <p>Define what each role can do. The Admin role always has full access.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "New role"}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Role name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Permissions</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {permissions.map((p) => (
                  <label key={p} style={{ display: "flex", gap: 6, fontSize: "0.9rem" }}>
                    <input
                      type="checkbox"
                      checked={selected.includes(p)}
                      onChange={() => togglePermission(selected, p, setSelected)}
                    />
                    {PERMISSION_LABELS[p] || p}
                  </label>
                ))}
              </div>
            </div>
            <button className="btn btn-primary">Create role</button>
          </form>
        </div>
      )}

      {roles.map((role) => (
        <div className="card" key={role.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontFamily: "var(--font-display)", margin: 0 }}>
              {role.name} {role.isSystem && <span className="badge">Built-in</span>}
            </h3>
            {!role.isSystem && (
              <button className="btn btn-danger" onClick={() => removeRole(role)}>Delete</button>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 12 }}>
            {permissions.map((p) => (
              <label key={p} style={{ display: "flex", gap: 6, fontSize: "0.9rem" }}>
                <input
                  type="checkbox"
                  disabled={role.isSystem}
                  checked={role.isSystem || role.permissions.includes(p)}
                  onChange={() => updateRolePermissions(role, p)}
                />
                {PERMISSION_LABELS[p] || p}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

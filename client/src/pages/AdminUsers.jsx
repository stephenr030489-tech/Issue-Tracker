import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

export default function AdminUsers() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [tempPassword, setTempPassword] = useState(null);
  const [error, setError] = useState("");

  function load() {
    api.listUsers(token).then((d) => setUsers(d.users));
    api.listRoles(token).then((d) => setRoles(d.roles));
  }

  useEffect(load, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setTempPassword(null);
    try {
      const { tempPassword } = await api.addUser(token, {
        name,
        email,
        roleIds: roleId ? [roleId] : [],
      });
      setTempPassword(tempPassword);
      setName("");
      setEmail("");
      setRoleId("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleActive(user) {
    await api.updateUser(token, user.id, { isActive: !user.isActive });
    load();
  }

  async function changeRole(user, newRoleId) {
    await api.updateUser(token, user.id, { roleIds: newRoleId ? [newRoleId] : [] });
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Members</h1>
          <p>Add teammates and control who has access.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "Add member"}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-banner">{error}</div>}
          {tempPassword && (
            <div className="badge" style={{ display: "block", marginBottom: 12, padding: 10 }}>
              Account created. Temporary password: <strong>{tempPassword}</strong> — share this
              with them securely; it won't be shown again.
            </div>
          )}
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Role</label>
              <select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
                <option value="">No role yet</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary">Create account</button>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.roles[0]?.id || ""}
                    onChange={(e) => changeRole(u, e.target.value)}
                  >
                    <option value="">No role</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <span className={`badge ${u.isActive ? "" : "badge-warn"}`}>
                    {u.isActive ? "Active" : "Deactivated"}
                  </span>
                </td>
                <td>
                  <button className="btn btn-secondary" onClick={() => toggleActive(u)}>
                    {u.isActive ? "Deactivate" : "Reactivate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

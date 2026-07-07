import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

export default function AdminGroups() {
  const { token } = useAuth();
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.listGroups(token).then((d) => setGroups(d.groups));
    api.listUsers(token).then((d) => setUsers(d.users));
  }

  useEffect(load, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.addGroup(token, { name });
      setName("");
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleMember(group, userId) {
    const memberIds = group.members.some((m) => m.id === userId)
      ? group.members.filter((m) => m.id !== userId).map((m) => m.id)
      : [...group.members.map((m) => m.id), userId];
    await api.updateGroupMembers(token, group.id, memberIds);
    load();
  }

  async function removeGroup(group) {
    if (!confirm(`Delete group "${group.name}"?`)) return;
    await api.deleteGroup(token, group.id);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Groups</h1>
          <p>Organize members into teams (e.g. Engineering, QA, Design).</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "New group"}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Group name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <button className="btn btn-primary">Create group</button>
          </form>
        </div>
      )}

      {groups.map((group) => (
        <div className="card" key={group.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontFamily: "var(--font-display)", margin: 0 }}>{group.name}</h3>
            <button className="btn btn-danger" onClick={() => removeGroup(group)}>Delete</button>
          </div>
          <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem" }}>
            {group.members.length} member{group.members.length === 1 ? "" : "s"}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {users.map((u) => (
              <label key={u.id} style={{ display: "flex", gap: 6, fontSize: "0.9rem" }}>
                <input
                  type="checkbox"
                  checked={group.members.some((m) => m.id === u.id)}
                  onChange={() => toggleMember(group, u.id)}
                />
                {u.name}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

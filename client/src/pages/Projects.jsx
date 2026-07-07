import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

export default function Projects() {
  const { token, can } = useAuth();
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.listProjects(token).then((d) => setProjects(d.projects));
  }

  useEffect(load, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.addProject(token, { key, name });
      setKey("");
      setName("");
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Everything your team is tracking, organized by project.</p>
        </div>
        {can("manage_projects") && (
          <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "New project"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Project key (short code, e.g. ENG)</label>
              <input value={key} onChange={(e) => setKey(e.target.value)} required />
            </div>
            <div className="field">
              <label>Project name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <button className="btn btn-primary">Create project</button>
          </form>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="card empty-state">No projects yet. Create one to start tracking issues.</div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr><th>Key</th><th>Name</th><th></th></tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td><span className="badge">{p.key}</span></td>
                  <td>{p.name}</td>
                  <td><Link to={`/projects/${p.id}`}>Open board →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

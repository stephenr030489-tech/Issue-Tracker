import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

const COLUMNS = [
  { status: "TODO", label: "To do" },
  { status: "IN_PROGRESS", label: "In progress" },
  { status: "IN_REVIEW", label: "In review" },
  { status: "DONE", label: "Done" },
];

const PRIORITY_LABEL = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };

export default function ProjectBoard() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.getProject(token, id).then((d) => setProject(d.project));
    api.listIssues(token, id).then((d) => setIssues(d.issues));
  }

  useEffect(load, [token, id]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.addIssue(token, { projectId: id, title, priority });
      setTitle("");
      setPriority("MEDIUM");
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function moveIssue(issue, status) {
    await api.updateIssue(token, issue.id, { status });
    load();
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    await api.addComment(token, selectedIssue.id, comment);
    setComment("");
    const { issues } = await api.listIssues(token, id);
    setIssues(issues);
    setSelectedIssue(issues.find((i) => i.id === selectedIssue.id));
  }

  if (!project) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{project.name}</h1>
          <p>Project key: {project.key}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "New issue"}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="field">
              <label>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                {Object.entries(PRIORITY_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary">Create issue</button>
          </form>
        </div>
      )}

      <div className="board">
        {COLUMNS.map((col) => (
          <div className="board-column" key={col.status}>
            <h3>{col.label} ({issues.filter((i) => i.status === col.status).length})</h3>
            {issues
              .filter((i) => i.status === col.status)
              .map((issue) => (
                <div
                  className="issue-card"
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="issue-key">{project.key}-{issue.number}</div>
                  <div className="issue-title">{issue.title}</div>
                  <div className="issue-meta">
                    <span className="badge badge-muted">{PRIORITY_LABEL[issue.priority]}</span>
                    {issue.assignee && <span className="badge">{issue.assignee.name}</span>}
                  </div>
                  <div style={{ marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {COLUMNS.filter((c) => c.status !== col.status).map((c) => (
                      <button
                        key={c.status}
                        className="btn btn-secondary"
                        style={{ fontSize: "0.7rem", padding: "4px 8px" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveIssue(issue, c.status);
                        }}
                      >
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>

      {selectedIssue && (
        <div className="card" style={{ marginTop: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", margin: 0 }}>
              {project.key}-{selectedIssue.number}: {selectedIssue.title}
            </h2>
            <button className="btn btn-secondary" onClick={() => setSelectedIssue(null)}>Close</button>
          </div>
          <p style={{ color: "var(--ink-soft)" }}>
            Reported by {selectedIssue.reporter.name}
            {selectedIssue.assignee ? ` · Assigned to ${selectedIssue.assignee.name}` : ""}
          </p>

          <h3 style={{ fontSize: "0.9rem" }}>Comments</h3>
          {selectedIssue.comments.length === 0 && <p style={{ color: "var(--ink-soft)" }}>No comments yet.</p>}
          {selectedIssue.comments.map((c) => (
            <div key={c.id} style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: "0.85rem" }}>{c.author.name}</strong>
              <p style={{ margin: "2px 0", fontSize: "0.9rem" }}>{c.body}</p>
            </div>
          ))}

          <form onSubmit={handleComment} style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <input
              style={{ flex: 1, padding: 9, border: "1px solid var(--border)", borderRadius: 8 }}
              placeholder="Add a comment…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="btn btn-primary">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}

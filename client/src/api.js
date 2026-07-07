const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export const api = {
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
  me: (token) => request("/auth/me", { token }),

  listUsers: (token) => request("/users", { token }),
  addUser: (token, body) => request("/users", { method: "POST", body, token }),
  updateUser: (token, id, body) => request(`/users/${id}`, { method: "PATCH", body, token }),

  listRoles: (token) => request("/roles", { token }),
  listPermissions: (token) => request("/roles/permissions", { token }),
  addRole: (token, body) => request("/roles", { method: "POST", body, token }),
  updateRole: (token, id, body) => request(`/roles/${id}`, { method: "PATCH", body, token }),
  deleteRole: (token, id) => request(`/roles/${id}`, { method: "DELETE", token }),

  listGroups: (token) => request("/groups", { token }),
  addGroup: (token, body) => request("/groups", { method: "POST", body, token }),
  updateGroupMembers: (token, id, memberIds) =>
    request(`/groups/${id}/members`, { method: "PATCH", body: { memberIds }, token }),
  deleteGroup: (token, id) => request(`/groups/${id}`, { method: "DELETE", token }),

  listProjects: (token) => request("/projects", { token }),
  addProject: (token, body) => request("/projects", { method: "POST", body, token }),
  getProject: (token, id) => request(`/projects/${id}`, { token }),

  listIssues: (token, projectId) => request(`/issues?projectId=${projectId}`, { token }),
  addIssue: (token, body) => request("/issues", { method: "POST", body, token }),
  updateIssue: (token, id, body) => request(`/issues/${id}`, { method: "PATCH", body, token }),
  addComment: (token, issueId, textBody) =>
    request(`/issues/${issueId}/comments`, { method: "POST", body: { body: textBody }, token }),

  listIntegrations: (token) => request("/integrations", { token }),
  setIntegration: (token, kind, body) => request(`/integrations/${kind}`, { method: "PUT", body, token }),
};

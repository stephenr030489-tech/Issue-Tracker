import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectBoard from "./pages/ProjectBoard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminRoles from "./pages/AdminRoles.jsx";
import AdminGroups from "./pages/AdminGroups.jsx";
import AdminIntegrations from "./pages/AdminIntegrations.jsx";

function RequireAuth({ children }) {
  const { token, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectBoard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/roles" element={<AdminRoles />} />
        <Route path="/admin/groups" element={<AdminGroups />} />
        <Route path="/admin/integrations" element={<AdminIntegrations />} />
      </Route>
    </Routes>
  );
}

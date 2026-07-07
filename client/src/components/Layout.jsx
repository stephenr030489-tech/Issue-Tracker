import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Layout() {
  const { user, logout, can } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="wordmark">Tracker</div>
        <nav>
          <NavLink to="/projects" className={({ isActive }) => (isActive ? "active" : "")}>
            Projects
          </NavLink>

          {(can("manage_users") || can("manage_roles") || can("manage_groups") || can("manage_integrations")) && (
            <>
              <div className="nav-label">Admin</div>
              {can("manage_users") && (
                <NavLink to="/admin/users" className={({ isActive }) => (isActive ? "active" : "")}>
                  Members
                </NavLink>
              )}
              {can("manage_roles") && (
                <NavLink to="/admin/roles" className={({ isActive }) => (isActive ? "active" : "")}>
                  Roles & permissions
                </NavLink>
              )}
              {can("manage_groups") && (
                <NavLink to="/admin/groups" className={({ isActive }) => (isActive ? "active" : "")}>
                  Groups
                </NavLink>
              )}
              {can("manage_integrations") && (
                <NavLink to="/admin/integrations" className={({ isActive }) => (isActive ? "active" : "")}>
                  Integrations
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div>{user?.name}</div>
          <div style={{ opacity: 0.7 }}>{user?.email}</div>
          <button
            className="btn btn-secondary"
            style={{ marginTop: 10, width: "100%" }}
            onClick={logout}
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

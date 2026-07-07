// Single source of truth for permission keys. Add new ones here as the app grows.
const ALL_PERMISSIONS = [
  "manage_users",
  "manage_roles",
  "manage_groups",
  "manage_projects",
  "manage_integrations",
  "create_issue",
  "edit_any_issue",
  "delete_issue",
  "comment",
];

function hasPermission(user, permission) {
  if (!user || !user.roles) return false;
  return user.roles.some(
    (ur) => ur.role.permissions.includes(permission) || ur.role.name === "Admin"
  );
}

module.exports = { ALL_PERMISSIONS, hasPermission };

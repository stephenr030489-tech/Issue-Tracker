const { hasPermission } = require("../utils/permissions");

// Usage: router.post("/", authenticate, requirePermission("manage_users"), handler)
function requirePermission(permission) {
  return (req, res, next) => {
    if (!hasPermission(req.user, permission)) {
      return res.status(403).json({ error: `Missing permission: ${permission}` });
    }
    next();
  };
}

module.exports = { requirePermission };

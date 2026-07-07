const express = require("express");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { requirePermission } = require("../middleware/requirePermission");
const { ALL_PERMISSIONS } = require("../utils/permissions");

const router = express.Router();
router.use(authenticate);

router.get("/permissions", (req, res) => {
  res.json({ permissions: ALL_PERMISSIONS });
});

router.get("/", requirePermission("manage_roles"), async (req, res) => {
  const roles = await prisma.role.findMany({ orderBy: { createdAt: "asc" } });
  res.json({ roles });
});

router.post("/", requirePermission("manage_roles"), async (req, res) => {
  const { name, permissions = [] } = req.body || {};
  if (!name) return res.status(400).json({ error: "Role name is required" });

  const invalid = permissions.filter((p) => !ALL_PERMISSIONS.includes(p));
  if (invalid.length) {
    return res.status(400).json({ error: `Unknown permissions: ${invalid.join(", ")}` });
  }

  const role = await prisma.role.create({ data: { name, permissions } });
  res.status(201).json({ role });
});

router.patch("/:id", requirePermission("manage_roles"), async (req, res) => {
  const { id } = req.params;
  const { name, permissions } = req.body || {};

  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Role not found" });
  if (existing.isSystem) {
    return res.status(400).json({ error: "The built-in Admin role can't be edited" });
  }

  if (permissions) {
    const invalid = permissions.filter((p) => !ALL_PERMISSIONS.includes(p));
    if (invalid.length) {
      return res.status(400).json({ error: `Unknown permissions: ${invalid.join(", ")}` });
    }
  }

  const role = await prisma.role.update({
    where: { id },
    data: { ...(name && { name }), ...(permissions && { permissions }) },
  });
  res.json({ role });
});

router.delete("/:id", requirePermission("manage_roles"), async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Role not found" });
  if (existing.isSystem) {
    return res.status(400).json({ error: "The built-in Admin role can't be deleted" });
  }
  await prisma.role.delete({ where: { id } });
  res.json({ ok: true });
});

module.exports = router;

const express = require("express");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { requirePermission } = require("../middleware/requirePermission");

const router = express.Router();
router.use(authenticate);

// Any logged-in member can see projects they belong to; admins see all.
router.get("/", async (req, res) => {
  const isAdmin = req.user.roles.some((ur) => ur.role.name === "Admin");
  const projects = await prisma.project.findMany({
    where: isAdmin ? {} : { members: { some: { userId: req.user.id } } },
    orderBy: { createdAt: "asc" },
  });
  res.json({ projects });
});

router.post("/", requirePermission("manage_projects"), async (req, res) => {
  const { key, name, memberIds = [], groupIds = [] } = req.body || {};
  if (!key || !name) return res.status(400).json({ error: "Project key and name are required" });

  const project = await prisma.project.create({
    data: {
      key: key.toUpperCase(),
      name,
      members: { create: [...new Set([req.user.id, ...memberIds])].map((userId) => ({ userId })) },
      groups: { create: groupIds.map((groupId) => ({ groupId })) },
    },
  });
  res.status(201).json({ project });
});

router.get("/:id", async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { members: { include: { user: true } }, groups: { include: { group: true } } },
  });
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json({ project });
});

module.exports = router;

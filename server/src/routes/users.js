const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { requirePermission } = require("../middleware/requirePermission");
const mailer = require("../utils/mailer");

const router = express.Router();
router.use(authenticate);

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isActive: user.isActive,
    createdAt: user.createdAt,
    roles: user.roles?.map((ur) => ({ id: ur.role.id, name: ur.role.name })) ?? [],
    groups: user.groups?.map((gm) => ({ id: gm.group.id, name: gm.group.name })) ?? [],
  };
}

const userInclude = {
  roles: { include: { role: true } },
  groups: { include: { group: true } },
};

// List all members
router.get("/", requirePermission("manage_users"), async (req, res) => {
  const users = await prisma.user.findMany({
    include: userInclude,
    orderBy: { createdAt: "asc" },
  });
  res.json({ users: users.map(publicUser) });
});

// Add a new member. Generates a temporary password and returns it once
// (email delivery can replace this once an email provider is configured).
router.post("/", requirePermission("manage_users"), async (req, res) => {
  const { email, name, roleIds = [] } = req.body || {};
  if (!email || !name) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return res.status(409).json({ error: "A user with that email already exists" });

  const tempPassword = crypto.randomBytes(6).toString("base64url");
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      name,
      passwordHash,
      roles: { create: roleIds.map((roleId) => ({ roleId })) },
    },
    include: userInclude,
  });

  await mailer.send({
    to: user.email,
    subject: "You've been added to Tracker",
    body: `Hi ${name}, an admin created an account for you. Temporary password: ${tempPassword}\nPlease log in and change it right away.`,
  });

  res.status(201).json({ user: publicUser(user), tempPassword });
});

// Update a member: active status and/or role assignments
router.patch("/:id", requirePermission("manage_users"), async (req, res) => {
  const { id } = req.params;
  const { isActive, roleIds } = req.body || {};

  if (typeof isActive === "boolean") {
    await prisma.user.update({ where: { id }, data: { isActive } });
  }

  if (Array.isArray(roleIds)) {
    await prisma.userRole.deleteMany({ where: { userId: id } });
    await prisma.userRole.createMany({
      data: roleIds.map((roleId) => ({ userId: id, roleId })),
      skipDuplicates: true,
    });
  }

  const user = await prisma.user.findUnique({ where: { id }, include: userInclude });
  res.json({ user: publicUser(user) });
});

module.exports = router;

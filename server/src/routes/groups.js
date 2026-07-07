const express = require("express");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { requirePermission } = require("../middleware/requirePermission");

const router = express.Router();
router.use(authenticate);

const groupInclude = { members: { include: { user: true } } };

function publicGroup(group) {
  return {
    id: group.id,
    name: group.name,
    members: group.members.map((m) => ({ id: m.user.id, name: m.user.name, email: m.user.email })),
  };
}

router.get("/", requirePermission("manage_groups"), async (req, res) => {
  const groups = await prisma.group.findMany({ include: groupInclude, orderBy: { createdAt: "asc" } });
  res.json({ groups: groups.map(publicGroup) });
});

router.post("/", requirePermission("manage_groups"), async (req, res) => {
  const { name, memberIds = [] } = req.body || {};
  if (!name) return res.status(400).json({ error: "Group name is required" });

  const group = await prisma.group.create({
    data: { name, members: { create: memberIds.map((userId) => ({ userId })) } },
    include: groupInclude,
  });
  res.status(201).json({ group: publicGroup(group) });
});

router.patch("/:id/members", requirePermission("manage_groups"), async (req, res) => {
  const { id } = req.params;
  const { memberIds } = req.body || {};
  if (!Array.isArray(memberIds)) {
    return res.status(400).json({ error: "memberIds must be an array of user ids" });
  }

  await prisma.groupMember.deleteMany({ where: { groupId: id } });
  await prisma.groupMember.createMany({
    data: memberIds.map((userId) => ({ groupId: id, userId })),
    skipDuplicates: true,
  });

  const group = await prisma.group.findUnique({ where: { id }, include: groupInclude });
  res.json({ group: publicGroup(group) });
});

router.delete("/:id", requirePermission("manage_groups"), async (req, res) => {
  await prisma.group.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

module.exports = router;

const express = require("express");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { hasPermission } = require("../utils/permissions");
const { notifyChat } = require("../utils/notify");

const router = express.Router();
router.use(authenticate);

const issueInclude = {
  reporter: true,
  assignee: true,
  comments: { include: { author: true }, orderBy: { createdAt: "asc" } },
};

// List issues for a project
router.get("/", async (req, res) => {
  const { projectId } = req.query;
  if (!projectId) return res.status(400).json({ error: "projectId query param is required" });

  const issues = await prisma.issue.findMany({
    where: { projectId },
    include: issueInclude,
    orderBy: { number: "asc" },
  });
  res.json({ issues });
});

// Create an issue
router.post("/", async (req, res) => {
  const { projectId, title, description, priority, type, assigneeId } = req.body || {};
  if (!projectId || !title) {
    return res.status(400).json({ error: "projectId and title are required" });
  }

  const lastIssue = await prisma.issue.findFirst({
    where: { projectId },
    orderBy: { number: "desc" },
  });
  const number = (lastIssue?.number ?? 0) + 1;

  const issue = await prisma.issue.create({
    data: {
      projectId,
      number,
      title,
      description,
      priority: priority || "MEDIUM",
      type: type || "TASK",
      assigneeId: assigneeId || null,
      reporterId: req.user.id,
      activity: { create: { action: "created", userId: req.user.id } },
    },
    include: issueInclude,
  });

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  notifyChat(`New issue *${project.key}-${number}*: ${title} (reported by ${req.user.name})`);

  res.status(201).json({ issue });
});

// Update an issue (status, priority, assignee, title, description)
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.issue.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Issue not found" });

  const isOwnIssue = existing.reporterId === req.user.id || existing.assigneeId === req.user.id;
  if (!isOwnIssue && !hasPermission(req.user, "edit_any_issue")) {
    return res.status(403).json({ error: "You can only edit issues you reported or are assigned to" });
  }

  const { title, description, status, priority, assigneeId } = req.body || {};
  const issue = await prisma.issue.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(assigneeId !== undefined && { assigneeId }),
      activity: {
        create: {
          action: status && status !== existing.status ? "status_changed" : "updated",
          detail: status ? `${existing.status} -> ${status}` : null,
          userId: req.user.id,
        },
      },
    },
    include: issueInclude,
  });

  res.json({ issue });
});

router.delete("/:id", async (req, res) => {
  if (!hasPermission(req.user, "delete_issue")) {
    return res.status(403).json({ error: "Missing permission: delete_issue" });
  }
  await prisma.issue.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// Comment on an issue
router.post("/:id/comments", async (req, res) => {
  const { body } = req.body || {};
  if (!body) return res.status(400).json({ error: "Comment body is required" });

  const comment = await prisma.comment.create({
    data: { issueId: req.params.id, authorId: req.user.id, body },
    include: { author: true },
  });
  await prisma.activityLog.create({
    data: { issueId: req.params.id, userId: req.user.id, action: "commented" },
  });

  res.status(201).json({ comment });
});

module.exports = router;

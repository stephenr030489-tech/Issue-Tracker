const express = require("express");
const prisma = require("../utils/prisma");
const { authenticate } = require("../middleware/auth");
const { requirePermission } = require("../middleware/requirePermission");

const router = express.Router();
router.use(authenticate, requirePermission("manage_integrations"));

router.get("/", async (req, res) => {
  const integrations = await prisma.integration.findMany();
  res.json({ integrations });
});

// Upsert a Slack/Teams/email integration by kind
router.put("/:kind", async (req, res) => {
  const { kind } = req.params;
  const { config, enabled } = req.body || {};
  if (!["slack", "teams", "email"].includes(kind)) {
    return res.status(400).json({ error: "kind must be slack, teams, or email" });
  }

  const existing = await prisma.integration.findFirst({ where: { kind } });
  const integration = existing
    ? await prisma.integration.update({
        where: { id: existing.id },
        data: { config, enabled: !!enabled },
      })
    : await prisma.integration.create({ data: { kind, config, enabled: !!enabled } });

  res.json({ integration });
});

module.exports = router;

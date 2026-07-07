const prisma = require("./prisma");

// Sends a plain-text notification to any enabled Slack/Teams integrations.
// Both Slack and Teams incoming webhooks accept { text: "..." } as a minimal payload.
async function notifyChat(message) {
  const integrations = await prisma.integration.findMany({
    where: { enabled: true, kind: { in: ["slack", "teams"] } },
  });

  await Promise.all(
    integrations.map(async (integration) => {
      const url = integration.config?.webhookUrl;
      if (!url) return;
      try {
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: message }),
        });
      } catch (err) {
        console.error(`Failed to notify ${integration.kind}:`, err.message);
      }
    })
  );
}

module.exports = { notifyChat };

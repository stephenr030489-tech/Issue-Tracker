import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { api } from "../api.js";

export default function AdminIntegrations() {
  const { token } = useAuth();
  const [integrations, setIntegrations] = useState({});
  const [webhooks, setWebhooks] = useState({ slack: "", teams: "" });

  function load() {
    api.listIntegrations(token).then(({ integrations }) => {
      const byKind = Object.fromEntries(integrations.map((i) => [i.kind, i]));
      setIntegrations(byKind);
      setWebhooks({
        slack: byKind.slack?.config?.webhookUrl || "",
        teams: byKind.teams?.config?.webhookUrl || "",
      });
    });
  }

  useEffect(load, [token]);

  async function saveWebhook(kind) {
    await api.setIntegration(token, kind, {
      config: { webhookUrl: webhooks[kind] },
      enabled: !!webhooks[kind],
    });
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Integrations</h1>
          <p>Connect Slack, Microsoft Teams, and email notifications.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Slack</h3>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.88rem" }}>
          Create an Incoming Webhook in your Slack workspace and paste the URL here.
          New-issue notifications will post to that channel.
        </p>
        <div className="field">
          <label>Webhook URL</label>
          <input
            placeholder="https://hooks.slack.com/services/..."
            value={webhooks.slack}
            onChange={(e) => setWebhooks((w) => ({ ...w, slack: e.target.value }))}
          />
        </div>
        <button className="btn btn-primary" onClick={() => saveWebhook("slack")}>
          Save Slack integration
        </button>
        {integrations.slack?.enabled && <span className="badge" style={{ marginLeft: 10 }}>Connected</span>}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Microsoft Teams</h3>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.88rem" }}>
          Create an Incoming Webhook connector on a Teams channel and paste the URL here.
        </p>
        <div className="field">
          <label>Webhook URL</label>
          <input
            placeholder="https://outlook.office.com/webhook/..."
            value={webhooks.teams}
            onChange={(e) => setWebhooks((w) => ({ ...w, teams: e.target.value }))}
          />
        </div>
        <button className="btn btn-primary" onClick={() => saveWebhook("teams")}>
          Save Teams integration
        </button>
        {integrations.teams?.enabled && <span className="badge" style={{ marginLeft: 10 }}>Connected</span>}
      </div>

      <div className="card">
        <h3 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Email</h3>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.88rem" }}>
          Email delivery needs a provider (e.g. Postmark, SendGrid, Resend) configured on the
          server side first — ask me to wire up whichever one you use, then this panel can
          hold the sender address and enable it.
        </p>
        <span className="badge badge-muted">Not yet configured</span>
      </div>
    </div>
  );
}

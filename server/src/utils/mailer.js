// Placeholder mailer. Swap in a real provider (Postmark, SendGrid, Resend, etc.)
// by filling in `send` below — every call site in the app already awaits it.
async function send({ to, subject, body }) {
  const configured = process.env.MAIL_PROVIDER_API_KEY;
  if (!configured) {
    console.log(`[mailer stub] Would send to ${to}: ${subject}\n${body}`);
    return { sent: false, reason: "No mail provider configured yet" };
  }
  // TODO: call your provider's API here using process.env.MAIL_PROVIDER_API_KEY
  return { sent: false, reason: "Mail provider integration not implemented yet" };
}

module.exports = { send };

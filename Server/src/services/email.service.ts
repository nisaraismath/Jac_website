const apiKey = () => process.env.RESEND_API_KEY;
const from = () => process.env.RESEND_FROM;
const appUrl = () => (process.env.APP_PUBLIC_URL ?? 'http://localhost:5173').replace(/\/$/, '');

async function send(to: string, subject: string, html: string, idempotencyKey: string) {
  if (!apiKey() || !from()) throw new Error('Email service is not configured. Set RESEND_API_KEY and RESEND_FROM.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify({ from: from(), to: [to], subject, html }),
  });
  const body = await response.json() as { id?: string; message?: string; name?: string };
  if (!response.ok || !body.id) throw new Error(body.message || body.name || `Email provider returned ${response.status}.`);
  return body.id;
}

export async function getSentEmailMessageId(emailId: string): Promise<string | null> {
  const response = await fetch(`https://api.resend.com/emails/${encodeURIComponent(emailId)}`, { headers: { Authorization: `Bearer ${apiKey()}` } });
  if (!response.ok) return null;
  const json = await response.json() as { message_id?: string; data?: { message_id?: string } };
  return json.message_id ?? json.data?.message_id ?? null;
}

export async function getReceivedEmail(emailId: string): Promise<{ from?: string; headers?: Record<string, string> } | null> {
  if (!apiKey()) return null;
  const response = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`, { headers: { Authorization: `Bearer ${apiKey()}` } }).catch(() => null);
  if (!response?.ok) return null;
  return await response.json() as { from?: string; headers?: Record<string, string> };
}

export async function sendInitialEmail(lead: { id: string; name: string; email: string }) {
  const name = escapeHtml(lead.name);
  return send(lead.email, 'Your Jumeirah American Clinic appointment request', `
    <div style="font-family:Arial,sans-serif;color:#191a18;max-width:600px;margin:auto;line-height:1.6">
      <h1 style="color:#315c7c">Thank you, ${name}</h1>
      <p>We received your appointment request. A member of our care team will contact you to help finalize your appointment.</p>
      <p><a href="${appUrl()}/jac-brochure.html">Download the JAC brochure</a></p>
      <p style="margin:28px 0"><a href="${appUrl()}/book-consultation.html" style="background:#c1a28b;color:#fff;padding:14px 24px;border-radius:28px;text-decoration:none;font-weight:bold">Book a Consultation</a></p>
      <p>Kind regards,<br>Jumeirah American Clinic</p>
    </div>`, `jac-initial-${lead.id}`);
}

export async function sendThankYouEmail(lead: { id: string; name: string; email: string }, eventId: string) {
  return send(lead.email, 'Thank you for getting back to us', `<p>Hello ${escapeHtml(lead.name)},</p><p>Thank you for your reply. Our care team will be in touch soon.</p><p>Jumeirah American Clinic</p>`, `jac-thanks-${lead.id}-${eventId}`);
}

export async function sendFollowUpEmail(lead: { id: string; name: string; email: string }) {
  return send(lead.email, 'Following up on your JAC appointment request', `<p>Hello ${escapeHtml(lead.name)},</p><p>We’re following up on your appointment request. If you would like to speak with our team, you can choose a convenient time below.</p><p><a href="${appUrl()}/book-consultation.html">Book a Consultation</a></p><p>Jumeirah American Clinic</p>`, `jac-follow-up-${lead.id}`);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

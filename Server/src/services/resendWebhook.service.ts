import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { recordReply, markThankYou } from '../models/lead.model.js';
import { getReceivedEmail, sendThankYouEmail } from './email.service.js';
import { HttpError } from '../errors/HttpError.js';

function getHeader(headers: IncomingHttpHeaders, key: string) {
  const value = headers[key];
  return Array.isArray(value) ? value[0] : value;
}

function verifySignature(rawBody: Buffer, headers: IncomingHttpHeaders) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const id = getHeader(headers, 'svix-id');
  const timestamp = getHeader(headers, 'svix-timestamp');
  const signatures = getHeader(headers, 'svix-signature');
  if (!secret || !id || !timestamp || !signatures || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const signedContent = `${id}.${timestamp}.${rawBody.toString('utf8')}`;
  const digest = createHmac('sha256', key).update(signedContent).digest('base64');
  return signatures.split(' ').some((signature) => {
    const candidate = signature.split(',')[1];
    if (!candidate) return false;
    const actualBytes = Buffer.from(digest);
    const candidateBytes = Buffer.from(candidate);
    return actualBytes.length === candidateBytes.length && timingSafeEqual(actualBytes, candidateBytes);
  });
}

export async function handleResendWebhook(rawBody: Buffer, headers: IncomingHttpHeaders) {
  if (!verifySignature(rawBody, headers)) throw new HttpError(400, 'Invalid webhook signature.');
  let event: { type?: string; data?: { email_id?: string; from?: string; subject?: string } };
  try { event = JSON.parse(rawBody.toString('utf8')); }
  catch { throw new HttpError(400, 'Invalid webhook JSON.'); }
  const eventId = getHeader(headers, 'svix-id');
  if (!eventId) throw new HttpError(400, 'Webhook event ID is missing.');
  if (event.type !== 'email.received' || !event.data?.from || !event.data.email_id) return { received: true };

  const receivedEmail = await getReceivedEmail(event.data.email_id);
  const from = receivedEmail?.from ?? event.data.from;
  const sender = from.match(/<([^>]+)>/)?.[1] ?? from;
  const inReplyTo = receivedEmail?.headers?.['in-reply-to'] ?? receivedEmail?.headers?.['In-Reply-To'] ?? '';
  const references = inReplyTo.match(/<[^>]+>/g) ?? [];
  const result = await recordReply(eventId, sender, event.data.subject ?? 'No subject', references);
  if (!result.lead || result.duplicate) return { received: true, matched: false, duplicate: result.duplicate };

  try {
    await sendThankYouEmail(result.lead, eventId);
    await markThankYou(result.lead.id, 'sent', 'Thank-you reply sent.');
  } catch (error) {
    await markThankYou(result.lead.id, 'failed', error instanceof Error ? error.message : 'Thank-you email failed.');
  }
  return { received: true, matched: true };
}

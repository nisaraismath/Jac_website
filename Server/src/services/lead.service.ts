import { claimInitialEmail, createLead, markInitialEmailFailed, markInitialEmailSent, type LeadInput } from '../models/lead.model.js';
import { getSentEmailMessageId, sendInitialEmail } from './email.service.js';
import { HttpError } from '../errors/HttpError.js';

function validateLead(input: Partial<LeadInput>): LeadInput {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const need = typeof input.need === 'string' ? input.need.trim() : '';
  const location = typeof input.location === 'string' ? input.location.trim() : '';
  const message = typeof input.message === 'string' ? input.message : '';

  if (!/^[\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)*$/u.test(name)) throw new HttpError(400, 'Enter a valid full name.');
  if (!/^\+971\s?(?:5\d{8}|[234679]\d{7})$/.test(phone)) throw new HttpError(400, 'Enter a valid UAE phone number.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (!need || !location) throw new HttpError(400, 'Choose a service and preferred location.');
  if (input.consent !== true) throw new HttpError(400, 'Consent is required before we can submit this request.');
  if (message.length > 500) throw new HttpError(400, 'Message must be 500 characters or fewer.');
  return { name, phone, email, need, location, message, consent: true };
}

export async function submitLead(untrustedInput: Partial<LeadInput>, idempotencyKey: string) {
  const lead = validateLead(untrustedInput);
  if (!/^[\w-]{16,128}$/.test(idempotencyKey)) throw new HttpError(400, 'A valid submission idempotency key is required.');
  let saved: Awaited<ReturnType<typeof createLead>>;
  try { saved = await createLead(lead, idempotencyKey); }
  catch (error) { console.error('Lead save failed:', error); throw new HttpError(503, 'We could not save your request. Please try again.'); }

  const leadId = String(saved.id);
  const claimed = await claimInitialEmail(leadId);
  if (!claimed) {
    // A duplicate request with the same key never creates another lead or sends
    // a second initial email. A previously failed delivery can be retried safely.
    if (saved.initialEmailSent || saved.status === 'initial_email_sent' || saved.status === 'follow_up_sent' || saved.status === 'reply_received') {
      return { leadId, duplicate: true };
    }
    if (saved.status === 'initial_email_sending' || saved.status === 'initial_email_pending') {
      return { leadId, duplicate: true };
    }
    throw new HttpError(502, 'Your request is saved, but email delivery failed. Retry the same submission or contact the clinic.');
  }

  let emailId: string;
  try {
    emailId = await sendInitialEmail({ id: leadId, ...saved.contact });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Email send failed.';
    await markInitialEmailFailed(leadId, detail);
    // Keep provider/configuration details in the backend logs for local diagnosis;
    // the API response remains safe to show to the patient.
    console.error(`Initial appointment email failed for lead ${leadId}:`, detail);
    throw new HttpError(502, 'Your request was saved, but we could not send the email. Please retry the same submission or contact the clinic.');
  }

  const messageId = await getSentEmailMessageId(emailId).catch(() => null);
  try {
    await markInitialEmailSent(leadId, emailId, messageId);
  } catch (error) {
    console.error(`Email accepted for lead ${leadId}, but saving its status failed:`, error);
    throw new HttpError(503, 'Your request was saved, but its delivery status could not be recorded. Please contact the clinic.');
  }
  return { leadId, duplicate: false };
}

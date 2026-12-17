import { createLead, markInitialEmailFailed, markInitialEmailSent, type LeadInput } from '../models/lead.model.js';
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

export async function submitLead(untrustedInput: Partial<LeadInput>) {
  const lead = validateLead(untrustedInput);
  let leadId: string;
  try { leadId = await createLead(lead); }
  catch (error) { console.error('Lead save failed:', error); throw new HttpError(503, 'We could not save your request. Please try again.'); }

  try {
    const emailId = await sendInitialEmail(lead);
    const messageId = await getSentEmailMessageId(emailId).catch(() => null);
    await markInitialEmailSent(leadId, emailId, messageId);
    return leadId;
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Email send failed.';
    await markInitialEmailFailed(leadId, detail);
    // Keep provider/configuration details in the backend logs for local diagnosis;
    // the API response remains safe to show to the patient.
    console.error(`Initial appointment email failed for lead ${leadId}:`, detail);
    throw new HttpError(502, 'Your request was saved, but we could not send the email. Please contact the clinic or try again.');
  }
}

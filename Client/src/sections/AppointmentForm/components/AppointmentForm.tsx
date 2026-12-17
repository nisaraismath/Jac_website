import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button, Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { appointmentInitialValues, appointmentLocations, appointmentServices } from '../data/appointmentFormData';
import type { AppointmentFormData, AppointmentFormProps } from '../types/appointmentForm.types';
import { apiRequest } from '../../../shared/services/api';
import styles from '../appointmentForm.module.css';

const appointmentVideos = [
  'appointment-clip-1.mp4',
  'appointment-clip-2.mp4',
  'appointment-clip-3.mp4',
  'appointment-clip-4.mp4',
  'appointment-clip-5.mp4',
];

function createSubmissionKey() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function AppointmentForm({ initialService = '', onNotify }: AppointmentFormProps) {
  const [form, setForm] = useState<AppointmentFormData>({ ...appointmentInitialValues, need: initialService });
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submissionKey, setSubmissionKey] = useState(createSubmissionKey);

  useEffect(() => {
    if (initialService) setForm((current) => ({ ...current, need: initialService }));
  }, [initialService]);

  const updateTextField = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const nextValue = name === 'name'
      ? value
        .replace(/[^\p{L}\p{M}\s]/gu, '')
        .replace(/^(\s*)(\p{L})/u, (_match, spaces: string, letter: string) => `${spaces}${letter.toLocaleUpperCase()}`)
      : name === 'phone'
        ? normalizeUaePhone(value)
        : name === 'message'
          ? value.slice(0, 500)
          : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    setErrors((current) => ({ ...current, [name as keyof AppointmentFormData]: undefined }));
    setSubmitError('');
    setSubmissionKey(createSubmissionKey());
  };

  const submitAppointment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fullName = form.name.trim();
    const nextErrors: Partial<Record<keyof AppointmentFormData, string>> = {};
    if (!fullName) nextErrors.name = 'Enter your full name.';
    if (!/^[\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)*$/u.test(fullName)) {
      if (fullName) nextErrors.name = 'Use letters and spaces only.';
    }
    if (!form.phone || !isValidUaePhone(form.phone)) nextErrors.phone = 'Enter a valid UAE number after +971.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!form.consent) nextErrors.consent = 'Consent is required to submit this request.';
    if (!form.need) nextErrors.need = 'Choose the care you need.';
    if (!form.location) nextErrors.location = 'Choose a preferred location.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const result = await apiRequest<{ leadId: string; message: string; duplicate?: boolean }>('/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify({ ...form, name: fullName }),
      });
      onNotify(result.duplicate
        ? result.message
        : 'Appointment request sent. Check your email for the brochure; our team will contact you to finalize your appointment.');
      setForm({ ...appointmentInitialValues, need: initialService });
      setSubmissionKey(createSubmissionKey());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'We could not send your request. Please try again.';
      setSubmitError(message);
      onNotify(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={`appointment-section section-pad ${styles.root}`} id="appointment">
      <div className="appointment-shell">
        <div className="appointment-form-column">
          <h2>Your health journey<br />starts here.</h2>
          <form className="appointment-form" onSubmit={submitAppointment} noValidate>
            <h3>Book your appointment</h3><p>Share what you need, and we’ll help you find care.</p>
            <div className="form-grid">
              <div className="form-field"><label htmlFor="appointment-name">Full name</label><TextField id="appointment-name" name="name" placeholder="Full name" value={form.name} onChange={updateTextField} error={Boolean(errors.name)} helperText={errors.name} required fullWidth size="small" slotProps={{ htmlInput: { maxLength: 100, autoComplete: 'name' } }} /></div>
              <div className="form-field"><label htmlFor="appointment-phone">Phone number</label><TextField id="appointment-phone" name="phone" type="tel" placeholder="+971" value={form.phone} onChange={updateTextField} error={Boolean(errors.phone)} helperText={errors.phone} required fullWidth size="small" slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'tel', maxLength: 14 } }} /></div>
              <div className="form-field"><span className="form-label" id="appointment-need-label">What are you looking for?</span><TextField id="appointment-need" select name="need" value={form.need} error={Boolean(errors.need)} helperText={errors.need} onChange={(event) => { setForm((current) => ({ ...current, need: String(event.target.value) })); setErrors((current) => ({ ...current, need: undefined })); setSubmissionKey(createSubmissionKey()); }} required fullWidth size="small" SelectProps={{ displayEmpty: true, SelectDisplayProps: { 'aria-labelledby': 'appointment-need-label' } }}>
                <MenuItem value="" disabled>Select an option</MenuItem>{appointmentServices.map((service) => <MenuItem value={service} key={service}>{service}</MenuItem>)}
              </TextField></div>
              <div className="form-field"><span className="form-label" id="appointment-location-label">Preferred location</span><TextField id="appointment-location" select name="location" value={form.location} error={Boolean(errors.location)} helperText={errors.location} onChange={(event) => { setForm((current) => ({ ...current, location: String(event.target.value) })); setErrors((current) => ({ ...current, location: undefined })); setSubmissionKey(createSubmissionKey()); }} required fullWidth size="small" SelectProps={{ displayEmpty: true, SelectDisplayProps: { 'aria-labelledby': 'appointment-location-label' } }}>
                <MenuItem value="" disabled>Select an option</MenuItem>{appointmentLocations.map((location) => <MenuItem value={location} key={location}>{location}</MenuItem>)}
              </TextField></div>
              <div className="form-field email-field"><label htmlFor="appointment-email">Email Address</label><TextField id="appointment-email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={updateTextField} error={Boolean(errors.email)} helperText={errors.email} required fullWidth size="small" slotProps={{ htmlInput: { autoComplete: 'email', maxLength: 254 } }} /></div>
              <div className="form-field message-field"><label htmlFor="appointment-message">Message</label><TextField id="appointment-message" name="message" placeholder="Tell us how we can help" value={form.message} onChange={updateTextField} multiline minRows={2} fullWidth size="small" slotProps={{ htmlInput: { maxLength: 500 } }} /><span className="message-counter">{form.message.length}/500</span></div>
            </div>
            <div className="consent-field">
              <FormControlLabel
                control={
                  <Checkbox
                    id="appointment-consent"
                    checked={form.consent}
                    onChange={(event) => {
                      setForm((current) => ({
                        ...current,
                        consent: event.target.checked
                      }));
                      setErrors((current) => ({
                        ...current,
                        consent: undefined
                      }));
                      setSubmissionKey(createSubmissionKey());
                    }}
                  />
                }
                label="I consent to Jumeirah American Clinic contacting me about this appointment request."
              />
              {errors.consent && <span className="consent-error" role="alert">{errors.consent}</span>}
            </div>
            <Button type="submit" disabled={isSubmitting} className="button button-tan submit-button">{isSubmitting ? 'Sending request…' : 'Request an Appointment'} {!isSubmitting && <ArrowForwardRoundedIcon />}</Button>
            {submitError && <p className="submit-error" role="alert">{submitError}</p>}
          </form>
        </div>
        <div className="appointment-visual">
          <div className="appointment-marquee" aria-label="Clinic videos">
            <div className="appointment-marquee-track">
              {[0, 1].map((copy) => (
                <div className="appointment-marquee-group" key={copy} aria-hidden={copy === 1}>
                  {appointmentVideos.map((video, index) => (
                    <video
                      key={video}
                      src={`/assets/${video}`}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      tabIndex={-1}
                      aria-label={copy === 0 ? `Clinic video ${index + 1}` : undefined}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function normalizeUaePhone(input: string): string {
  let digits = input.replace(/\D/g, '');

  if (/^\s*\+971/.test(input)) digits = input.slice(input.indexOf('+971') + 4).replace(/\D/g, '');
  else if (digits.startsWith('00971')) digits = digits.slice(5);
  else if (digits.startsWith('971')) digits = digits.slice(3);
  else if (digits.startsWith('0')) digits = digits.slice(1);

  return digits ? `+971 ${digits.slice(0, 9)}` : '';
}

function isValidUaePhone(phone: string): boolean {
  const nationalNumber = phone.replace(/\D/g, '').replace(/^971/, '');
  const validMobile = /^5\d{8}$/.test(nationalNumber);
  const validLandline = /^[234679]\d{7}$/.test(nationalNumber);
  return validMobile || validLandline;
}

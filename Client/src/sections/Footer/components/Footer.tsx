import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import { Brand } from '../../../shared/components/Brand';
import { clinicBranches, footerGroups } from '../data/footerData';
import type { FooterProps } from '../types/footer.types';
import styles from '../footer.module.css';

export function Footer({ onNotify }: FooterProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const updateEmail = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setEmailError('');
    setSubscribed(false);
  };

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(email.trim() ? 'Enter a valid email address.' : 'Enter your email address.');
      setSubscribed(false);
      return;
    }
    setEmailError('');
    setSubscribed(true);
    onNotify('Thank you for subscribing to JAC updates.');
    setEmail('');
  };

  return (
    <footer className={`site-footer ${styles.root}`}>
      <div className="footer-main">
        <div className="footer-connect">
          <h2>Stay connected with JAC</h2>
          <form className="newsletter" onSubmit={subscribe} noValidate>
            <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
            <input id="newsletter-email" type="email" placeholder="Enter your email" autoComplete="email" value={email} onChange={updateEmail} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? 'newsletter-error' : subscribed ? 'newsletter-success' : undefined} />
            <Button type="submit" aria-label="Subscribe to JAC updates"><ArrowForwardRoundedIcon /></Button>
          </form>
          {emailError && <p className="newsletter-message error" id="newsletter-error" role="alert">{emailError}</p>}
          {subscribed && <p className="newsletter-message success" id="newsletter-success" role="status">Thanks — you’re subscribed to JAC updates.</p>}
          <div className="footer-contact">
            <a href="tel:800522823"><PhoneRoundedIcon /><span>800-522823</span></a>
            <span className="contact-divider" aria-hidden="true" />
            <a href="/jac-brochure.html" download><DownloadRoundedIcon /><span>Download Brochure</span></a>
          </div>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          {footerGroups.map((group) => (
            <div className="footer-link-group" key={group.title}>
              <h3>{group.title}</h3>
              {group.links.map((link) => <a href={link.href} key={link.label}>{link.label}</a>)}
            </div>
          ))}
          <div className="footer-link-group footer-branches">
            <h3>Branches</h3>
            {clinicBranches.map((branch) => (
              <div className="branch" key={branch.name}>
                <strong>{branch.name}</strong>
                {branch.address.map((line) => <span key={line}>{line}</span>)}
              </div>
            ))}
          </div>
        </nav>
      </div>

      <div className="footer-brand-panel">
        <div className="brand-panel-top">
          <Brand light />
          <div className="legal-links">
            <span>MOH License No: Q7CVRMJP-060826</span>
            <span aria-hidden="true">|</span>
            <a href="#privacy" onClick={(event) => { event.preventDefault(); onNotify('Privacy policy information will be published here.'); }}>Privacy Policy</a>
          </div>
        </div>
        <div className="brand-panel-bottom">
          <nav className="social-links" aria-label="Social media">
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
          </nav>
          <span>Copyright 2026. Jumeirah American Clinic</span>
        </div>
      </div>
    </footer>
  );
}

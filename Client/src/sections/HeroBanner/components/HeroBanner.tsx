import { Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import type { HeroBannerProps } from '../types/heroBanner.types';
import { heroBannerContent } from '../data/heroBannerData';
import styles from '../heroBanner.module.css';

export function HeroBanner({ onNavigate }: HeroBannerProps) {
  return (
    <section className={`hero ${styles.root}`} aria-label="Welcome to Jumeirah American Clinic">
      <div className="hero-photo" />
      <div className="hero-shade" />
      <div className="hero-content page-shell">
        <h1 className="hero-animate">A more personal approach<br className="desktop-break" /> to your health.</h1>
        <div className="hero-copy hero-animate">
          <p>{heroBannerContent.description}</p>
          <div className="hero-links">
            <Button className="button button-white" onClick={() => onNavigate('#appointment')}>Book an Appointment <ArrowForwardRoundedIcon /></Button>
            <button className="text-link" onClick={() => onNavigate('#specialists')}>Meet Our Specialists <ArrowForwardRoundedIcon /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

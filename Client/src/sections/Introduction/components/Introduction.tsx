import { useState } from 'react';
import { Button, Dialog, IconButton } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { clinicStats, introductionContent } from '../data/introductionData';
import type { ScrollToSection } from '../../../shared/types';
import styles from '../introduction.module.css';

interface IntroductionProps {
  onNavigate: ScrollToSection;
}

export function Introduction({ onNavigate }: IntroductionProps) {
  const [videoOpen, setVideoOpen] = useState(false);
  return (
    <>
      <section className={`welcome-section section-pad ${styles.root}`} id="welcome">
        <div className="welcome-layout">
          <div className="stats-stack">
            {clinicStats.map((stat, index) => (
              <article key={stat.label} className={`stat-card ${stat.color} stat-${index} reveal`}>
                <strong className="stat-value" data-target={stat.target} data-suffix={stat.suffix}>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
          <div className="welcome-feature reveal">
            <SectionHeading eyebrow={introductionContent.eyebrow} title={introductionContent.heading} />
            <div className="welcome-image-wrap">
              <video src="/assets/intro_vid.mp4" autoPlay muted loop playsInline aria-label="Jumeirah American Clinic introduction video" />
              <Button className="welcome-video-play" aria-label="Play clinic introduction video" onClick={() => setVideoOpen(true)}><PlayArrowRoundedIcon /></Button>
            </div>
            <div className="welcome-feature-copy">
              <p>{introductionContent.paragraph}</p>
              <Button className="button button-tan" onClick={() => onNavigate('#care')}>Discover JAC <ArrowForwardRoundedIcon /></Button>
            </div>
          </div>
        </div>
      </section>
      <Dialog open={videoOpen} onClose={() => setVideoOpen(false)} maxWidth="lg" fullWidth aria-labelledby="intro-video-title" PaperProps={{ className: styles.videoDialog }}>
        <h2 id="intro-video-title" className="visually-hidden">Jumeirah American Clinic introduction</h2>
        <IconButton className="intro-video-close" onClick={() => setVideoOpen(false)} aria-label="Close video"><CloseRoundedIcon /></IconButton>
        <video src="/assets/intro_vid.mp4" autoPlay controls playsInline />
      </Dialog>
    </>
  );
}

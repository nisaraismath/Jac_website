import { useState } from 'react';
import { Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Specialists } from '../../Specialists/components/Specialists';
import { Articles } from '../../Articles/components/Articles';
import { careOptions } from '../data/howWeCareData';
import type { ScrollToSection } from '../../../shared/types';
import styles from '../howWeCare.module.css';

interface HowWeCareProps {
  onNavigate: ScrollToSection;
  onReadMore: () => void;
}

export function HowWeCare({ onNavigate, onReadMore }: HowWeCareProps) {
  const [selectedOption, setSelectedOption] = useState<string>('Understand your needs');
  const [selectedDate, setSelectedDate] = useState(20);
  const calendarTiles = [
    { date: 12, x: 18.97, y: 21.33, w: 11.56, h: 20.11 }, { date: 13, x: 31.33, y: 21.33, w: 11.56, h: 20.11 }, { date: 14, x: 44.13, y: 21.33, w: 11.56, h: 20.11 }, { date: 15, x: 57.11, y: 21.33, w: 11.56, h: 20.11 }, { date: 16, x: 69.84, y: 21.33, w: 11.56, h: 20.11 },
    { date: 17, x: 6.61, y: 43.89, w: 11.43, h: 19.89 }, { date: 18, x: 18.73, y: 43.89, w: 11.74, h: 19.89 }, { date: 19, x: 31.33, y: 43.89, w: 11.87, h: 19.89 }, { date: 20, x: 43.76, y: 43.11, w: 12.6, h: 21.78 }, { date: 21, x: 57.17, y: 43.89, w: 11.74, h: 19.89 }, { date: 22, x: 69.84, y: 43.89, w: 11.56, h: 19.89 }, { date: 23, x: 82.20, y: 43.89, w: 11.43, h: 19.89 },
    { date: 24, x: 18.54, y: 65.78, w: 11.87, h: 20.11 }, { date: 25, x: 31.27, y: 65.78, w: 11.93, h: 20.11 }, { date: 26, x: 44.13, y: 65.78, w: 11.99, h: 20.11 }, { date: 27, x: 57.11, y: 65.78, w: 11.93, h: 20.11 }, { date: 28, x: 69.84, y: 65.78, w: 11.68, h: 20.11 },
  ];
  return (
    <section className={styles.journey} id="care" aria-label="How we care">
      <div className={`care-section section-pad ${styles.root}`}>
      <SectionHeading eyebrow="HOW WE CARE" title="Care that’s centered around you" />
      <div className="care-grid">
        <article className="care-card care-feature reveal"><img className="care-collage" src="/assets/personalized-care.png" alt="A patient and a clinician sharing a calm conversation" loading="lazy" /><div className="care-feature-copy"><h3>Your health. Your needs. Your journey.</h3><p>We take the time to understand you, listen to your concerns, and create care around what matters most.</p><Button className="button button-tan" onClick={() => onNavigate('#appointment')}>Book an Appointment <ArrowForwardRoundedIcon /></Button></div></article>
        <article className="care-card care-steps reveal"><div className="step-icons" aria-label="Three steps to personalized care"><img src="/assets/how-care-step-1.png" alt="" /><i /><img src="/assets/how-care-step-2.png" alt="" /><i /><img src="/assets/how-care-step-3.png" alt="" /></div><h3>Understand your needs.</h3><p>We begin by listening to your concerns, health goals, and individual needs.</p></article>
        <article className="care-card care-plan reveal"><h3>A plan built around you.</h3><p>Your care is tailored to your health and goals.</p><div className="choice-chips" role="group" aria-label="Your care journey steps">{[0, 1].map((row) => <div className={`choice-chips-row ${row === 1 ? 'reverse' : 'forward'}`} key={row} aria-hidden={row === 1}><div className="choice-chips-track">{[0, 1].map((copy) => <div className="choice-chips-group" key={copy} aria-hidden={copy === 1}>{careOptions.map((option) => <button tabIndex={row === 0 && copy === 0 ? 0 : -1} type="button" className={`care-option ${selectedOption === option.value ? 'selected' : ''}`} key={`${row}-${copy}-${option.value}`} aria-pressed={selectedOption === option.value} onClick={() => setSelectedOption(option.value)}>{option.label}</button>)}</div>)}</div></div>)}</div></article>
        <article className="care-card care-calendar reveal"><h3>Care that suits you.</h3><p>We simplify accessing care, from choosing a specialist to finding an appointment.</p><div className="calendar-picker" role="group" aria-label="Choose an appointment date"><img src="/assets/how-care-calendar.png" alt="" aria-hidden="true" />{calendarTiles.map(({ date, x, y, w, h }) => <button type="button" key={date} data-date={date} className={`calendar-date ${selectedDate === date ? 'selected' : ''} ${selectedDate !== 20 && date === 20 ? 'reset-art-selection' : ''}`} aria-label={`Select day ${date}`} aria-pressed={selectedDate === date} onClick={() => setSelectedDate(date)} style={{ left: `${x + w / 2}%`, top: `${y + h / 2}%`, width: 44, height: 44, transform: 'translate(-50%, -50%)' }}><span>{date}</span></button>)}</div></article>
        <article className="care-card care-expertise reveal"><span className="expertise-seal" aria-hidden="true"><img className="expertise-seal-art" src="/assets/jac-seal.svg" alt="" /><img className="expertise-monogram" src="/assets/jac-monogram.svg" alt="" /></span><h3>Expertise, working together.</h3><p>Our approach combines medical expertise for connected, comprehensive care.</p></article>
      </div>
      </div>
      <Specialists onBook={() => onNavigate('#appointment')} />
      <Articles onReadMore={onReadMore} />
    </section>
  );
}

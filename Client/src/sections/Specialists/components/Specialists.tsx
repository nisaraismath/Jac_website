import { Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { specialists } from '../data/specialistsData';
import type { SpecialistsProps } from '../types/specialists.types';
import styles from '../specialists.module.css';

export function Specialists({ onBook }: SpecialistsProps) {
  return (
    <div className={`${styles.root} specialists-screen`} id="specialists">
      <SectionHeading eyebrow="OUR SPECIALISTS" title="Meet the specialists behind your care." />
      <div className="specialists-panel">
        <div className="doctor-grid" role="region" aria-label="Medical specialists" tabIndex={0}>
          {specialists.map((specialist) => <article className="doctor-card reveal" key={specialist.name}><img src={`/assets/${specialist.image}`} alt={specialist.name} loading="lazy" /><h3>{specialist.name}</h3><p>{specialist.role}</p></article>)}
        </div>

        <div className="section-center"><Button className="button button-tan" onClick={onBook}>Meet Our Specialists <ArrowForwardRoundedIcon /></Button></div>
      </div>
    </div>
  );
}

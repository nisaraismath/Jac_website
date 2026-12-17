import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { specialists } from '../data/specialistsData';
import type { SpecialistsProps } from '../types/specialists.types';
import styles from '../specialists.module.css';

export function Specialists({ onBook }: SpecialistsProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = (element: HTMLDivElement) => {
    setAtStart(element.scrollLeft <= 2);
    setAtEnd(element.scrollLeft + element.clientWidth >= element.scrollWidth - 2);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    updateEdges(track);
    const observer = new ResizeObserver(() => updateEdges(track));
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.doctor-card');
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * ((card?.getBoundingClientRect().width ?? track.clientWidth) + gap), behavior: 'smooth' });
  };

  return (
    <div className={`${styles.root} specialists-screen`} id="specialists">
      <SectionHeading eyebrow="OUR SPECIALISTS" title="Meet the specialists behind your care." />
      <div className="specialists-panel">
        <div className="doctor-grid" ref={trackRef} onScroll={(event) => updateEdges(event.currentTarget)} role="region" aria-label="Medical specialists carousel" tabIndex={0}>
          {specialists.map((specialist) => <article className="doctor-card reveal" key={specialist.name}><img src={`/assets/${specialist.image}`} alt={specialist.name} loading="lazy" /><h3>{specialist.name}</h3><p>{specialist.role}</p></article>)}
        </div>

        <div className="section-center"><Button className="button button-tan" onClick={onBook}>Meet Our Specialists <ArrowForwardRoundedIcon /></Button></div>
      </div>
    </div>
  );
}

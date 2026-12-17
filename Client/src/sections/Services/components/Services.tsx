import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { services } from '../data/servicesData';
import type { ServicesProps } from '../types/service.types';
import styles from '../services.module.css';

export function Services({ onChooseService, onNotify }: ServicesProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(0);

  const updateCarouselPosition = (element: HTMLDivElement) => {
    const card = element.querySelector<HTMLElement>('.service-card');
    const gap = Number.parseFloat(window.getComputedStyle(element).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : element.clientWidth;
    const lastIndex = step ? Math.max(0, Math.ceil((element.scrollWidth - element.clientWidth) / step)) : 0;
    setMaxIndex(lastIndex);
    setCurrentIndex(Math.max(0, Math.min(lastIndex, Math.round(element.scrollLeft / step))));
  };

  useEffect(() => {
    const element = carouselRef.current;
    if (!element) return undefined;
    updateCarouselPosition(element);
    const observer = new ResizeObserver(() => updateCarouselPosition(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const moveCarousel = (direction: -1 | 1) => {
    const element = carouselRef.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>('.service-card');
    const gap = Number.parseFloat(window.getComputedStyle(element).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : element.clientWidth;
    element.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setCurrentIndex((index) => Math.max(0, Math.min(maxIndex, index + direction)));
  };

  return (
    <section className={`services-section section-pad ${styles.root}`} id="services">
      <SectionHeading eyebrow="SERVICES" title="Comprehensive care for every stage of life" light>
        <Button className="button button-white explore-button" onClick={() => onNotify('Explore all care areas with our team — call 800-522823.')}>Explore all services <ArrowForwardRoundedIcon /></Button>
      </SectionHeading>
      <div className="service-viewport" ref={carouselRef} role="region" tabIndex={0} aria-label="Care services carousel" onScroll={(event) => updateCarouselPosition(event.currentTarget)}>
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <div className="service-photo"><img src={`/assets/${service.image}`} alt="" loading="lazy" /><span className="service-hover-icon" aria-hidden="true"><MedicalServicesRoundedIcon /></span></div>
            <div className="service-card-copy"><h3>{service.title}</h3><p>{service.description}</p><Button className="button button-tan" onClick={() => onChooseService(service.title)}>View Details <ArrowForwardRoundedIcon /></Button></div>
          </article>
        ))}
      </div>
      <div className="carousel-controls">
        <IconButton aria-label="Previous services" disabled={currentIndex <= 0} onClick={() => moveCarousel(-1)}><ArrowBackRoundedIcon /></IconButton>
        <IconButton aria-label="Next services" disabled={currentIndex >= maxIndex} onClick={() => moveCarousel(1)}><ArrowForwardRoundedIcon /></IconButton>
      </div>
    </section>
  );
}

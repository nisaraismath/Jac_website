import type { SectionHeadingProps } from '../types';
import styles from './sectionHeading.module.css';

export function SectionHeading({ eyebrow, title, light = false, children }: SectionHeadingProps) {
  return (
    <div className={`section-heading ${light ? 'light' : ''} ${styles.heading}`}>
      <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>
      {children}
    </div>
  );
}

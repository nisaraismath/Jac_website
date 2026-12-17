import type { BrandProps } from '../types';
import styles from './brand.module.css';

export function Brand({ light = false }: BrandProps) {
  return (
    <a href="#top" className={`brand ${light ? 'brand-light' : ''} ${styles.brand}`} aria-label="Jumeirah American Clinic home">
      <span className="brand-seal" aria-hidden="true">
        <img className="brand-seal-art" src="/assets/jac-seal.svg" alt="" />
        <img className="brand-monogram" src="/assets/jac-monogram.svg" alt="" />
      </span>
      <span className="brand-copy"><strong>Jumeirah American Clinic</strong><small>Quality Care and Innovation Redefined</small></span>
    </a>
  );
}

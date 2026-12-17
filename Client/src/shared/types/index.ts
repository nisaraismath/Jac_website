import type { ReactNode } from 'react';

export type Notify = (message: string) => void;
export type ScrollToSection = (selector: string) => void;

export interface BrandProps {
  light?: boolean;
}

export interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  light?: boolean;
  children?: ReactNode;
}

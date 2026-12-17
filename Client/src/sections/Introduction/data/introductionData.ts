import type { ClinicStat } from '../types/introduction.types';

export const clinicStats: ClinicStat[] = [
  { value: '02', target: 2, suffix: '', label: 'Dubai Locations', color: 'blue' },
  { value: '14+', target: 14, suffix: '+', label: 'Medical Specialists', color: 'cream' },
  { value: '04', target: 4, suffix: '', label: 'Core Care Areas', color: 'tan' },
  { value: '360°', target: 360, suffix: '°', label: 'Patient-Centered Care', color: 'cream' },
];

export const introductionContent = {
  eyebrow: 'WELCOME TO JAC',
  heading: 'Healthcare designed around you, with expertise you can trust.',
  subheading: 'Expertise with a personal touch.',
  paragraph: 'At Jumeirah American Clinic, we combine specialists, advanced technology, and personalized care. We support your health at every life stage.',
};

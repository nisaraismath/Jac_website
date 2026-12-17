import type { FooterLink } from '../types/footer.types';

export const footerGroups: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Quick Links',
    links: [
      { label: 'Who We Are', href: '#welcome' },
      { label: 'Leadership', href: '#specialists' },
      { label: 'Specialists', href: '#specialists' },
      { label: 'Insurance', href: '#appointment' },
      { label: 'Blog', href: '#articles' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Women’s Health', href: '#services' },
      { label: 'Wellness', href: '#services' },
      { label: 'General Medicine', href: '#services' },
      { label: 'Men’s Health', href: '#services' },
      { label: 'Fibroid Clinic', href: '#services' },
    ],
  },
];

export const clinicBranches = [
  {
    name: 'Al Wasl branch',
    address: ['Al Manara, Al Wasl Rd', 'Al Razi Building 64, Block F,', 'Dubai, UAE'],
  },
  {
    name: 'Dubai Healthcare City branch',
    address: ['Dubai Healthcare City, Dubai, UAE'],
  },
];

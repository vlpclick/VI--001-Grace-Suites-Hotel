export const SITE_CONFIG = {
  name: 'GRACE SUITES',
  tagline: 'Where Luxury Meets Comfort.',
  location: 'Kanpur, Uttar Pradesh',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1',
};

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Suites', href: '/suites' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

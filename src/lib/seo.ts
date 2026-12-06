import { site } from './site';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
}

export function canonical(path: string): string {
  const clean = path === '/' ? '' : path.replace(/\/$/, '');
  return `${site.url}${clean}`;
}

export function pageTitle(title: string): string {
  return title === site.name ? `${site.name} | ${site.title}` : `${title} | ${site.name}`;
}

/** schema.org Person built only from public identity data. */
export function personJsonLd(imageUrl?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.title,
    url: site.url,
    email: `mailto:${site.email}`,
    sameAs: [site.linkedin],
    ...(imageUrl ? { image: imageUrl } : {}),
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Birla Institute of Technology and Science, Pilani' },
      { '@type': 'CollegeOrUniversity', name: 'Anna University' },
    ],
    knowsAbout: [
      'Software quality engineering',
      'API test automation',
      'Integration validation',
      'Continuous integration quality gates',
    ],
  };
}

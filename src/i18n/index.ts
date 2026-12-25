import { en } from './en';
import { ta } from './ta';

export type Lang = 'en' | 'ta';
export type Strings = typeof en;

export const LANGS: Lang[] = ['en', 'ta'];
export const strings: Record<Lang, Strings> = { en, ta };

/** English lives at the root, Tamil under /ta. `path` is always the English path. */
export function href(lang: Lang, path: string): string {
  if (lang === 'en') return path;
  if (path === '/') return '/ta';
  if (path.startsWith('/#')) return `/ta${path.slice(1)}`;
  return `/ta${path}`;
}

/** For `[...locale]` routes: undefined is English at the root, 'ta' is Tamil. */
export function localePaths() {
  return [{ params: { locale: undefined } }, { params: { locale: 'ta' } }];
}

export function langOf(locale: string | undefined): Lang {
  return locale === 'ta' ? 'ta' : 'en';
}

export const ROUTES = {
  home: '/',
  money: '/#money',
  careers: '/#careers',
  moveIn: '/tools/move-in-costs',
  commute: '/guides/raise-vs-commute',
  shop: '/guides/family-shop-experience',
  about: '/about',
} as const;

export const X_PROFILE = 'https://x.com/WithSabarish';
export const X_HANDLE = '@WithSabarish';

/** Keeps "₹22,000" on one line. Input is trusted copy from this folder, never reader input. */
export function nb(text: string): string {
  return text.replace(/[−-]?₹\d(?:[\d,]*\d)?/g, (m) => `<span class="nb">${m}</span>`);
}

import type { Badge, Locale } from '../../content.schema';

/** Text wordmark until a logo exists, and the name used in the copyright line. */
export const BRAND = { wordmark: 'NOURDIC', name: 'Nourdic' };

/** Root path of each locale's page. Anchor links must include it because of `<base href="/">`. */
export const LOCALE_PATHS: Record<Locale, string> = { fi: '/', en: '/en/' };

export const LOCALE_LABELS: Record<Locale, string> = { fi: 'FI', en: 'EN' };

export interface UiStrings {
  languageName: string;
  languageSwitch: string;
  homeLink: string;
  skipToContent: string;
  openMenu: string;
  closeMenu: string;
  mainNavigation: string;
  opensInNewTab: string;
  badges: Record<Badge, { first: string; second: string }>;
  countdown: { days: string; hours: string; minutes: string; seconds: string };
  reviews: {
    region: string;
    quote: (text: string) => string;
    previous: string;
    next: string;
    position: (current: number, total: number) => string;
  };
  footer: {
    explore: string;
    contact: string;
    follow: string;
    backToTop: string;
    email: string;
    phone: string;
    location: string;
    privacy: string;
  };
}

export const ui: Record<Locale, UiStrings> = {
  fi: {
    languageName: 'Suomi',
    languageSwitch: 'Kieli',
    homeLink: 'Nourdic, etusivu',
    skipToContent: 'Siirry sisältöön',
    openMenu: 'Avaa valikko',
    closeMenu: 'Sulje valikko',
    mainNavigation: 'Päänavigaatio',
    opensInNewTab: '(avautuu uuteen välilehteen)',
    badges: {
      bestseller: { first: 'Myydyin', second: 'tuoksu' },
      limited: { first: 'Rajoitettu', second: 'erä' },
      new: { first: 'Uusi', second: 'tuoksu' },
    },
    countdown: {
      days: 'Päivää',
      hours: 'Tuntia',
      minutes: 'Minuuttia',
      seconds: 'Sekuntia',
    },
    reviews: {
      region: 'Asiakkaiden arvostelut',
      quote: (text) => `”${text}”`,
      previous: 'Edellinen arvostelu',
      next: 'Seuraava arvostelu',
      position: (current, total) => `${current} / ${total}`,
    },
    footer: {
      explore: 'Tutustu',
      contact: 'Yhteystiedot',
      follow: 'Seuraa',
      backToTop: 'Takaisin ylös',
      email: 'Sähköposti',
      phone: 'Puhelin',
      location: 'Sijainti',
      privacy: 'Tietosuojaseloste',
    },
  },
  en: {
    languageName: 'English',
    languageSwitch: 'Language',
    homeLink: 'Nourdic, home',
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNavigation: 'Main navigation',
    opensInNewTab: '(opens in a new tab)',
    badges: {
      bestseller: { first: 'Best', second: 'Seller' },
      limited: { first: 'Limited', second: 'Edition' },
      new: { first: 'New', second: 'Arrival' },
    },
    countdown: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    reviews: {
      region: 'Customer reviews',
      quote: (text) => `“${text}”`,
      previous: 'Previous review',
      next: 'Next review',
      position: (current, total) => `${current} / ${total}`,
    },
    footer: {
      explore: 'Explore',
      contact: 'Contact',
      follow: 'Follow',
      backToTop: 'Back to top',
      email: 'Email',
      phone: 'Phone',
      location: 'Location',
      privacy: 'Privacy policy',
    },
  },
};

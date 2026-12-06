import type { Badge, Locale } from '../../content.schema';

export interface UiStrings {
  languageName: string;
  switchLanguage: string;
  openMenu: string;
  closeMenu: string;
  mainNavigation: string;
  scrollToProducts: string;
  opensInNewTab: string;
  badges: Record<Badge, { first: string; second: string }>;
  countdown: { days: string; hours: string; minutes: string; seconds: string; next: string };
  reviews: { previous: string; next: string; position: (current: number, total: number) => string };
  footer: { contact: string; follow: string; privacy: string };
}

export const ui: Record<Locale, UiStrings> = {
  fi: {
    languageName: 'Suomi',
    switchLanguage: 'In English',
    openMenu: 'Avaa valikko',
    closeMenu: 'Sulje valikko',
    mainNavigation: 'Päänavigaatio',
    scrollToProducts: 'Siirry tuotteisiin',
    opensInNewTab: 'avautuu uuteen välilehteen',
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
      next: 'Seuraavaksi:',
    },
    reviews: {
      previous: 'Edellinen arvostelu',
      next: 'Seuraava arvostelu',
      position: (current, total) => `${current} / ${total}`,
    },
    footer: { contact: 'Yhteystiedot', follow: 'Seuraa', privacy: 'Tietosuojaseloste' },
  },
  en: {
    languageName: 'English',
    switchLanguage: 'Suomeksi',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNavigation: 'Main navigation',
    scrollToProducts: 'Scroll to products',
    opensInNewTab: 'opens in a new tab',
    badges: {
      bestseller: { first: 'Best', second: 'seller' },
      limited: { first: 'Limited', second: 'Edition' },
      new: { first: 'New', second: 'Arrival' },
    },
    countdown: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      next: 'Next:',
    },
    reviews: {
      previous: 'Previous review',
      next: 'Next review',
      position: (current, total) => `${current} / ${total}`,
    },
    footer: { contact: 'Contact', follow: 'Follow', privacy: 'Privacy policy' },
  },
};

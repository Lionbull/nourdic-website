import type { Locale } from '../../content.schema';

const NUMBER_LOCALES: Record<Locale, string> = { fi: 'fi-FI', en: 'en-IE' };

export function formatPrice(price: number, locale: Locale): string {
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
}

const ROMAN: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

export function toRoman(value: number): string {
  let rest = value;
  let result = '';
  for (const [amount, numeral] of ROMAN) {
    while (rest >= amount) {
      result += numeral;
      rest -= amount;
    }
  }
  return result;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//.test(url);
}

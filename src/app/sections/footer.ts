import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Settings } from '../../content.schema';
import type { Locale } from '../i18n/locales';
import { BRAND, LOCALE_PATHS, ui } from '../i18n/ui';
import { LanguageSwitch } from './language-switch';

@Component({
  selector: 'app-footer',
  imports: [LanguageSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html',
})
export class FooterSection {
  readonly settings = input.required<Settings>();
  readonly locale = input.required<Locale>();
  readonly showDropLink = input(true);

  protected readonly brand = BRAND;
  /** Build year, so the prerendered HTML and the hydrated page agree. */
  protected readonly year = new Date(__BUILD_TIME__).getFullYear();
  protected readonly strings = computed(() => ui[this.locale()]);
  protected readonly links = computed(() => {
    const nav = this.settings().nav;
    const base = LOCALE_PATHS[this.locale()];
    return [
      { href: `${base}#products`, label: nav.products },
      ...(this.showDropLink() ? [{ href: `${base}#drop`, label: nav.drop }] : []),
      { href: `${base}#reviews`, label: nav.reviews },
      { href: `${base}#top`, label: this.strings().footer.backToTop },
    ];
  });

  protected telHref(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
  }
}

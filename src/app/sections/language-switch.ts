import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LOCALES, type Locale } from '../i18n/locales';
import { LOCALE_LABELS, LOCALE_PATHS, ui } from '../i18n/ui';

@Component({
  selector: 'app-language-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './language-switch.html',
})
export class LanguageSwitch {
  readonly locale = input.required<Locale>();
  readonly variant = input<'pill' | 'text'>('pill');

  private readonly document = inject(DOCUMENT);

  protected readonly strings = computed(() => ui[this.locale()]);

  protected readonly options = computed(() =>
    LOCALES.map((locale) => ({
      locale,
      href: LOCALE_PATHS[locale],
      label: LOCALE_LABELS[locale],
      name: ui[locale].languageName,
      current: locale === this.locale(),
    })),
  );

  protected readonly groupClass = computed(() =>
    this.variant() === 'pill' ? 'flex gap-1' : 'flex items-center gap-1',
  );

  protected linkClass(current: boolean): string {
    if (this.variant() === 'text') {
      return (
        'inline-flex min-h-11 min-w-8 items-center justify-center ' +
        (current ? 'text-text' : 'text-muted hover:text-text')
      );
    }
    return (
      'inline-flex h-11 min-w-11 items-center justify-center border px-3 text-[13px] transition-colors ' +
      (current
        ? 'border-text bg-text text-surface'
        : 'border-line text-text hover:border-text')
    );
  }

  /** Keeps the current #section when switching language. */
  protected switchTo(event: MouseEvent, locale: Locale): void {
    const hash = this.document.location.hash;
    if (!hash || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    this.document.location.assign(LOCALE_PATHS[locale] + hash);
  }
}

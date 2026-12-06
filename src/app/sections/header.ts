import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { Settings } from '../../content.schema';
import type { Locale } from '../i18n/locales';
import { BRAND, LOCALE_PATHS, ui } from '../i18n/ui';
import { LanguageSwitch } from './language-switch';

@Component({
  selector: 'app-header',
  imports: [LanguageSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './header.html',
})
export class Header {
  readonly settings = input.required<Settings>();
  readonly locale = input.required<Locale>();
  readonly showDropLink = input(true);

  protected readonly brand = BRAND;
  protected readonly strings = computed(() => ui[this.locale()]);
  protected readonly base = computed(() => LOCALE_PATHS[this.locale()]);
  protected readonly links = computed(() => {
    const nav = this.settings().nav;
    const base = this.base();
    return [
      { href: `${base}#products`, label: nav.products },
      ...(this.showDropLink() ? [{ href: `${base}#drop`, label: nav.drop }] : []),
      { href: `${base}#reviews`, label: nav.reviews },
      { href: `${base}#contact`, label: nav.contact },
    ];
  });

  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly menuPanel = viewChild<ElementRef<HTMLElement>>('menuPanel');
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const window = this.document.defaultView!;
      const onScroll = () => this.scrolled.set(window.scrollY > 4);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        this.document.body.style.overflow = '';
      });
    });
  }

  protected openMenu(): void {
    this.menuOpen.set(true);
    this.document.body.style.overflow = 'hidden';
    afterNextRender(() => this.closeButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeMenu(restoreFocus = true): void {
    this.menuOpen.set(false);
    this.document.body.style.overflow = '';
    if (restoreFocus) this.menuButton().nativeElement.focus();
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      this.menuPanel()?.nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.document.activeElement;

    if (event.shiftKey && (active === first || !focusable.includes(active as HTMLElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import type { LocaleContent } from './content/content';
import { getActiveDrop } from './content/drops';
import { CountdownSection } from './sections/countdown';
import { FactsSection } from './sections/facts';
import { FooterSection } from './sections/footer';
import { Header } from './sections/header';
import { HeroSection } from './sections/hero';
import { ProductsSection } from './sections/products';
import { ReviewsSection } from './sections/reviews';

@Component({
  selector: 'app-home-page',
  imports: [Header, HeroSection, FactsSection, ProductsSection, CountdownSection, ReviewsSection, FooterSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.html',
})
export class HomePage {
  readonly content = input.required<LocaleContent>();

  private readonly buildTime = new Date(__BUILD_TIME__);
  /** The visitor's clock; null until the page runs in the browser. */
  private readonly clock = signal<Date | null>(null);

  /** Build time until hydration, so the prerendered HTML and the first client render match. */
  protected readonly now = computed(() => this.clock() ?? this.buildTime);
  protected readonly live = computed(() => this.clock() !== null);

  /** The countdown section and its links are hidden when there is no future drop and no fallback text. */
  protected readonly showDrop = computed(() => {
    const drops = this.content().drops;
    return (
      getActiveDrop(drops.drops, this.now()) !== null ||
      Boolean(drops.fallbackHeadline || drops.fallbackText)
    );
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let timer: ReturnType<typeof setInterval> | undefined;
      const tick = () => this.clock.set(new Date());
      const start = () => {
        tick();
        timer ??= setInterval(tick, 1000);
      };
      const stop = () => {
        clearInterval(timer);
        timer = undefined;
      };
      const onVisibilityChange = () => (document.hidden ? stop() : start());

      document.addEventListener('visibilitychange', onVisibilityChange);
      if (!document.hidden) start();

      destroyRef.onDestroy(() => {
        stop();
        document.removeEventListener('visibilitychange', onVisibilityChange);
      });
    });
  }
}

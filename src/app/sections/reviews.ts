import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { LocaleContent } from '../content/content';
import type { Locale } from '../i18n/locales';
import { ui } from '../i18n/ui';

@Component({
  selector: 'app-reviews',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reviews.html',
})
export class ReviewsSection {
  readonly reviews = input.required<LocaleContent['reviews']>();
  readonly locale = input.required<Locale>();

  protected readonly strings = computed(() => ui[this.locale()]);
  protected readonly index = signal(0);
  protected readonly count = computed(() => this.reviews().items.length);
  protected readonly current = computed(() => this.reviews().items[this.index()]);

  protected previous(): void {
    this.index.update((i) => (i - 1 + this.count()) % this.count());
  }

  protected next(): void {
    this.index.update((i) => (i + 1) % this.count());
  }
}

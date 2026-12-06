import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { LocaleContent } from '../content/content';
import type { Locale } from '../i18n/locales';
import { ui } from '../i18n/ui';
import { keyStep, swipeStep, wrapIndex } from './carousel';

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

  private swipeStart: { id: number; x: number; y: number } | null = null;

  protected previous(): void {
    this.go(-1);
  }

  protected next(): void {
    this.go(1);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const step = keyStep(event);
    if (step === 0 || this.count() < 2) return;
    event.preventDefault();
    this.go(step);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    this.swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  protected onPointerUp(event: PointerEvent): void {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start || start.id !== event.pointerId || this.count() < 2) return;
    this.go(swipeStep(event.clientX - start.x, event.clientY - start.y));
  }

  protected onPointerCancel(): void {
    this.swipeStart = null;
  }

  private go(step: number): void {
    if (step !== 0) this.index.update((i) => wrapIndex(i, step, this.count()));
  }
}

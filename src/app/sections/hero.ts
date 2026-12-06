import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Hero } from '../../content.schema';
import type { Locale } from '../i18n/locales';
import { LOCALE_PATHS } from '../i18n/ui';

@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
})
export class HeroSection {
  readonly hero = input.required<Hero>();
  readonly locale = input.required<Locale>();

  protected readonly productsHref = computed(() => `${LOCALE_PATHS[this.locale()]}#products`);
}

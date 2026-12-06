import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Collection } from '../../content.schema';
import type { ProductEntry } from '../content/content';
import { formatPrice, isExternalUrl } from '../i18n/format';
import type { Locale } from '../i18n/locales';
import { ui } from '../i18n/ui';

@Component({
  selector: 'app-products',
  imports: [NgOptimizedImage, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products.html',
})
export class ProductsSection {
  readonly collection = input.required<Collection>();
  readonly products = input.required<ProductEntry[]>();
  readonly locale = input.required<Locale>();

  protected readonly strings = computed(() => ui[this.locale()]);
  protected readonly external = isExternalUrl;

  protected price(value: number): string {
    return formatPrice(value, this.locale());
  }
}

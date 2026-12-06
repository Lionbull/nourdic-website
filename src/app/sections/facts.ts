import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Facts } from '../../content.schema';
import { toRoman } from '../i18n/format';

const DIVIDER = 'before:absolute before:inset-y-0 before:-left-3 before:w-px before:bg-line sm:before:-left-5';

/** Dividers sit in the middle of the column gap: 4 columns on desktop, 2 × 2 below that. */
const CELL_CLASSES = ['', DIVIDER, `${DIVIDER} before:hidden lg:before:block`, DIVIDER];

@Component({
  selector: 'app-facts',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './facts.html',
})
export class FactsSection {
  readonly facts = input.required<Facts>();

  protected readonly cellClasses = CELL_CLASSES;
  protected readonly numeral = (index: number) => toRoman(index + 1);
}

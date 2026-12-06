import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Drops } from '../../content.schema';
import { getActiveDrop, getTimeLeft } from '../content/drops';
import { isExternalUrl } from '../i18n/format';
import type { Locale } from '../i18n/locales';
import { ui } from '../i18n/ui';

@Component({
  selector: 'app-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './countdown.html',
})
export class CountdownSection {
  readonly drops = input.required<Drops>();
  readonly now = input.required<Date>();
  /** False in the prerendered HTML, where the timer shows `--` until the browser knows the real time. */
  readonly live = input(false);
  readonly locale = input.required<Locale>();

  protected readonly strings = computed(() => ui[this.locale()]);
  protected readonly external = isExternalUrl;

  protected readonly active = computed(() => getActiveDrop(this.drops().drops, this.now()));

  protected readonly units = computed(() => {
    const labels = this.strings().countdown;
    const drop = this.active();
    const left = drop && this.live() ? getTimeLeft(drop.at, this.now()) : null;
    const format = (value: number | undefined) => (value === undefined ? '--' : String(value).padStart(2, '0'));
    return [
      { label: labels.days, value: format(left?.days) },
      { label: labels.hours, value: format(left?.hours) },
      { label: labels.minutes, value: format(left?.minutes) },
      { label: labels.seconds, value: format(left?.seconds) },
    ];
  });
}

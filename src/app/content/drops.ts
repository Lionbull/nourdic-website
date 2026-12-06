import type { Drop } from '../../content.schema';
import { parseDropDate } from './dates';

export interface DatedDrop extends Drop {
  at: Date;
}

/** Drops strictly after `now`, earliest first. List order in the CMS is ignored. */
export function getUpcomingDrops(drops: readonly Drop[], now: Date): DatedDrop[] {
  return drops
    .flatMap((drop) => {
      const at = parseDropDate(drop.date);
      return at && at.getTime() > now.getTime() ? [{ ...drop, at }] : [];
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** The drop to count down to: the earliest one still in the future. */
export function getActiveDrop(drops: readonly Drop[], now: Date): DatedDrop | null {
  return getUpcomingDrops(drops, now)[0] ?? null;
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Whole days, hours, minutes and seconds until `target`; all zero once it has passed. */
export function getTimeLeft(target: Date, now: Date): TimeLeft {
  const totalSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor(totalSeconds / 3_600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
  };
}

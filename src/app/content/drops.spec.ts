import { describe, expect, it } from 'vitest';
import type { Drop } from '../../content.schema';
import { getActiveDrop, getTimeLeft, getUpcomingDrops } from './drops';

const drop = (headline: string, date: string): Drop => ({ headline, date, label: 'Next drop', description: '…' });

const now = new Date('2027-01-10T12:00:00Z');

describe('getActiveDrop', () => {
  it('returns null for an empty list', () => {
    expect(getActiveDrop([], now)).toBeNull();
  });

  it('ignores drops in the past', () => {
    expect(getActiveDrop([drop('old', '2027-01-01T12:00:00Z')], now)).toBeNull();
  });

  it('treats a drop at exactly now as finished', () => {
    expect(getActiveDrop([drop('now', now.toISOString())], now)).toBeNull();
  });

  it('picks the earliest future drop, whatever the list order', () => {
    const drops = [
      drop('later', '2027-03-01T12:00:00Z'),
      drop('past', '2027-01-01T12:00:00Z'),
      drop('soon', '2027-01-11T12:00:00Z'),
    ];
    expect(getActiveDrop(drops, now)?.headline).toBe('soon');
    expect(getUpcomingDrops(drops, now).map((d) => d.headline)).toEqual(['soon', 'later']);
  });

  it('reads dates without an offset as Helsinki time', () => {
    // 14:30 in Helsinki (UTC+2 in January) is 12:30 UTC, so it is still ahead of 12:00 UTC.
    const active = getActiveDrop([drop('local', '2027-01-10T14:30:00')], now);
    expect(active?.at.toISOString()).toBe('2027-01-10T12:30:00.000Z');
  });

  it('moves on to the next drop once the active one has passed', () => {
    const drops = [drop('first', '2027-01-10T12:00:01Z'), drop('second', '2027-01-12T12:00:00Z')];
    expect(getActiveDrop(drops, now)?.headline).toBe('first');
    expect(getActiveDrop(drops, new Date('2027-01-10T12:00:01Z'))?.headline).toBe('second');
  });
});

describe('getTimeLeft', () => {
  it('splits the remaining time into whole units', () => {
    const target = new Date(now.getTime() + ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000 + 999);
    expect(getTimeLeft(target, now)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it('never goes below zero', () => {
    expect(getTimeLeft(new Date('2027-01-01T00:00:00Z'), now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

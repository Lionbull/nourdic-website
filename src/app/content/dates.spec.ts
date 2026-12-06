import { parseDropDate } from './dates';

const iso = (value: string) => parseDropDate(value)?.toISOString();

describe('parseDropDate', () => {
  it('respects an explicit offset', () => {
    expect(iso('2027-01-15T18:00:00+02:00')).toBe('2027-01-15T16:00:00.000Z');
    expect(iso('2027-01-15T18:00:00-0500')).toBe('2027-01-15T23:00:00.000Z');
  });

  it('treats Z as UTC', () => {
    expect(iso('2027-01-15T18:00:00Z')).toBe('2027-01-15T18:00:00.000Z');
  });

  it('interprets values without an offset as Helsinki winter time (UTC+2)', () => {
    expect(iso('2027-01-15T18:00:00')).toBe('2027-01-15T16:00:00.000Z');
    expect(iso('2027-01-15T18:00')).toBe('2027-01-15T16:00:00.000Z');
  });

  it('interprets values without an offset as Helsinki summer time (UTC+3)', () => {
    expect(iso('2027-07-01T12:30:00.000')).toBe('2027-07-01T09:30:00.000Z');
  });

  it('handles the days around the DST switch', () => {
    expect(iso('2027-03-28T02:00:00')).toBe('2027-03-28T00:00:00.000Z');
    expect(iso('2027-03-28T05:00:00')).toBe('2027-03-28T02:00:00.000Z');
  });

  it('keeps milliseconds', () => {
    expect(iso('2027-01-15T18:00:00.250Z')).toBe('2027-01-15T18:00:00.250Z');
  });

  it('rejects malformed or impossible dates', () => {
    for (const value of ['', 'TBD', '2027-01-15', '15.1.2027 18:00', '2027-02-30T10:00:00', '2027-01-15T25:00:00', '2027-01-15T18:00:00+15:00']) {
      expect(parseDropDate(value), value).toBeNull();
    }
  });
});

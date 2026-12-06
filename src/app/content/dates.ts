export const SITE_TIME_ZONE = 'Europe/Helsinki';

const ISO_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:?\d{2})?$/;

/**
 * Parses an ISO 8601 date-time as stored by the CMS. Values without a UTC
 * offset are wall-clock times in Europe/Helsinki. Returns null when the value
 * is not a real date-time.
 */
export function parseDropDate(value: string): Date | null {
  const match = ISO_DATE_TIME.exec(value.trim());
  if (!match) return null;

  const [, year, month, day, hour, minute, second = '0', fraction = '0', zone] = match;
  const millis = Number(fraction.padEnd(3, '0').slice(0, 3));
  const wallTime = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second, millis);

  const check = new Date(wallTime);
  if (
    check.getUTCFullYear() !== +year ||
    check.getUTCMonth() !== +month - 1 ||
    check.getUTCDate() !== +day ||
    check.getUTCHours() !== +hour ||
    check.getUTCMinutes() !== +minute ||
    check.getUTCSeconds() !== +second
  ) {
    return null;
  }

  if (zone === undefined) {
    return new Date(zonedWallTimeToUtc(wallTime, SITE_TIME_ZONE));
  }
  if (zone === 'Z') {
    return new Date(wallTime);
  }

  const sign = zone.startsWith('-') ? -1 : 1;
  const digits = zone.slice(1).replace(':', '');
  const offsetHours = Number(digits.slice(0, 2));
  const offsetMinutes = Number(digits.slice(2, 4));
  if (offsetHours > 14 || offsetMinutes > 59) return null;

  return new Date(wallTime - sign * (offsetHours * 60 + offsetMinutes) * 60_000);
}

function timeZoneOffsetMs(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  const zonedAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  const wholeSeconds = Math.floor(instant / 1000) * 1000;
  return zonedAsUtc - wholeSeconds;
}

function zonedWallTimeToUtc(wallTime: number, timeZone: string): number {
  const firstGuess = wallTime - timeZoneOffsetMs(wallTime, timeZone);
  return wallTime - timeZoneOffsetMs(firstGuess, timeZone);
}

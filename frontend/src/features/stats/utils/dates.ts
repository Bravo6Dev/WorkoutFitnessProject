import type { DateRange } from '../../../api/stats';

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

function atMidnight(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

export function formatDate(date: string, includeYear = true) {
  return (includeYear ? fullDate : shortDate).format(atMidnight(date));
}

export function lastDays(days: number, today: string): DateRange {
  const start = atMidnight(today);
  start.setUTCDate(start.getUTCDate() - days + 1);
  return { from: start.toISOString().slice(0, 10), to: today };
}

export function validateRange(range: DateRange, today: string) {
  const fields: Partial<Record<keyof DateRange, string>> = {};
  for (const field of ['from', 'to'] as const) {
    const date = range[field];
    const parsed = atMidnight(date);
    if (!date) fields[field] = field === 'from' ? 'Enter a start date.' : 'Enter an end date.';
    else if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.valueOf())
      || parsed.toISOString().slice(0, 10) !== date || date > today) {
      fields[field] = 'Enter a valid date that is today or earlier.';
    }
  }
  if (!fields.from && !fields.to && range.from > range.to) {
    fields.to = 'End date must be on or after the start date.';
  }
  return fields;
}

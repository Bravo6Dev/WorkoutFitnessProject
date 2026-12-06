const dateOptions = { day: 'numeric', month: 'short', timeZone: 'UTC' } as const;
const shortDate = new Intl.DateTimeFormat('en-GB', dateOptions);
const dateWithYear = new Intl.DateTimeFormat('en-GB', { ...dateOptions, year: 'numeric' });
const longDate = new Intl.DateTimeFormat('en-GB', { ...dateOptions, year: 'numeric', weekday: 'short' });

export function atMidnight(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

export function formatDate(date: string) {
  return longDate.format(atMidnight(date)).replace(',', '');
}

export function formatShortDate(date: string) {
  return shortDate.format(atMidnight(date));
}

export function formatDateRange(from: string, to: string) {
  const start = from.slice(0, 4) === to.slice(0, 4) ? formatShortDate(from) : dateWithYear.format(atMidnight(from));
  return `${start} – ${dateWithYear.format(atMidnight(to))}`;
}

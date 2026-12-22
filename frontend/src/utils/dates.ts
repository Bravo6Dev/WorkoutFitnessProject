const dateOptions = { day: 'numeric', month: 'short', timeZone: 'UTC' } as const;
const shortDate = new Intl.DateTimeFormat('en-GB', dateOptions);
const dateWithYear = new Intl.DateTimeFormat('en-GB', { ...dateOptions, year: 'numeric' });
const weekdayDate = new Intl.DateTimeFormat('en-GB', { ...dateOptions, weekday: 'short' });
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

/** "Today", "Yesterday", or the weekday and date; the year appears once it is not this one. */
export function formatRecentDate(date: string, today: string) {
  const days = Math.round((atMidnight(today).valueOf() - atMidnight(date).valueOf()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return (date.slice(0, 4) === today.slice(0, 4) ? weekdayDate : longDate).format(atMidnight(date)).replace(',', '');
}

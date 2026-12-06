const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatSessionDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`)).replace(',', '');
}

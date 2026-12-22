const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function formatNumber(value: number) {
  return numberFormat.format(value);
}

export function formatKg(value: number) {
  return `${formatNumber(value)} kg`;
}

export function plural(count: number, word: string) {
  return `${formatNumber(count)} ${word}${count === 1 ? '' : 's'}`;
}

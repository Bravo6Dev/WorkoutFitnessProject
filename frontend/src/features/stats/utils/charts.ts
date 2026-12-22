import type { Theme } from '@mui/material';
import { axisClasses } from '@mui/x-charts/ChartsAxis';
import { chartsGridClasses } from '@mui/x-charts/ChartsGrid';
import { useEffect, useState } from 'react';
import { formatNumber } from '../../../utils/formatNumber';

export const chartHeight = 220;
export const chartMargin = { left: 56, right: 28, top: 12, bottom: 36 };

// Capped so tick labels still fit inside the fixed chart margins at large text sizes.
export const tickLabelStyle = { fontSize: 'min(0.8125rem, 14px)' };

// The axis selectors name the root too, or the chart's own colors win depending on style order.
export const chartSx = ({ palette }: Theme) => ({
  [`& .${chartsGridClasses.line}`]: { stroke: palette.divider, strokeWidth: 1 },
  [`& .${axisClasses.root} .${axisClasses.line}`]: { stroke: palette.divider, strokeWidth: 1 },
  [`& .${axisClasses.root} .${axisClasses.tickLabel}`]: { fill: palette.text.secondary },
});

export const tooltipProps = {
  // Also shifts sideways, so a wide tooltip near the edge of a phone screen is not cut off.
  modifiers: [{ name: 'preventOverflow', options: { altAxis: true, padding: 8 } }],
  sx: { '& .MuiChartsTooltip-paper': { bgcolor: 'background.raised', border: 1, borderColor: 'divider' } },
};

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

/** One style for the whole axis: compact once any value reaches five digits, so labels are never clipped. */
export function axisFormat(values: number[]) {
  return values.some((value) => value >= 10_000) ? (value: number) => compact.format(value) : formatNumber;
}

export function useWidth() {
  const [node, ref] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [ref, width] as const;
}

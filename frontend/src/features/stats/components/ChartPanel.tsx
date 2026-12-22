import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import type { ReactNode } from 'react';
import { surface } from '../../../theme';

interface Table {
  name: string;
  columns: [string, string];
  rows: { key: string | number; label: string; value: string }[];
}

export function ChartPanel({ title, note, table, children }: { title: string; note?: string; table: Table; children: ReactNode }) {
  return (
    <Box sx={{ ...surface, pt: 2, minWidth: 0 }}>
      <Box sx={{ px: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 1.5 }}>
        <Typography variant="h3">{title}</Typography>
        {note && <Typography variant="body2" color="text.secondary">{note}</Typography>}
      </Box>
      {/* The drawing cannot be read or navigated by assistive technology; the table carries the same figures. */}
      <Box aria-hidden>{children}</Box>
      <Box sx={visuallyHidden}>
        <table>
          <caption>{table.name}</caption>
          <thead><tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{table.rows.map((row) => <tr key={row.key}><th scope="row">{row.label}</th><td>{row.value}</td></tr>)}</tbody>
        </table>
      </Box>
    </Box>
  );
}

import { surface } from '../../../theme';

export const chartGrid = { display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } };

/** A wrapping row, so large figures and large text move to a new line instead of breaking apart. */
export const totalsRow = { display: 'flex', flexWrap: 'wrap', ...surface, py: 1 } as const;

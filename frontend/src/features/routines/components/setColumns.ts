import { touchTarget } from '../../../theme';

/** Shared by the column labels and the set rows, so they line up. */
export const setColumns = {
  display: 'grid',
  gridTemplateColumns: `${touchTarget}px minmax(0, 1fr) minmax(0, 1fr) ${touchTarget}px`,
  columnGap: 1,
  alignItems: 'center',
  textAlign: 'center',
} as const;

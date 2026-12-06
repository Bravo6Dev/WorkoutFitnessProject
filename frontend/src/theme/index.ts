import { alpha, createTheme } from '@mui/material/styles';

const slate = {
  50: '#F7F8FA',
  100: '#EDF0F5',
  200: '#D8DEE8',
  400: '#8E9BB0',
  600: '#49576D',
  900: '#14171C',
};

const trackBlue = '#1B3F8F';
const paper = '#FFFFFF';

export const laneYellow = '#F5C400';
export const pageWidth = { detail: 760, wide: 1040 };
export const mobileNavHeight = 56;
export const mobileNavClearance = `calc(${mobileNavHeight + 1}px + env(safe-area-inset-bottom))`;
export const touchTarget = 44;
export const muscleGroupInk = {
  Chest: '#873A40',
  Back: '#295580',
  Shoulders: '#5A467C',
  Biceps: '#6A4D2F',
  Triceps: '#7A3E67',
  Forearms: '#4E596B',
  Core: '#376463',
  Quadriceps: '#3C6743',
  Hamstrings: '#7B4B32',
  Glutes: '#783D55',
  Calves: '#555F36',
  'Full Body': '#344D72',
} as const;

const focusRing = { outline: `2px solid ${trackBlue}`, outlineOffset: 3 };

export const theme = createTheme({
  palette: {
    primary: { main: trackBlue, contrastText: paper },
    background: { default: slate[50], paper },
    text: { primary: slate[900], secondary: slate[600] },
    divider: slate[200],
    info: { main: trackBlue, light: slate[100], dark: slate[600], contrastText: paper },
    error: { main: '#B32B37' },
    success: { main: '#25613B' },
    warning: { main: '#8A520C' },
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Inter Tight Variable", system-ui, sans-serif',
    h1: { fontSize: '2.074rem', fontWeight: 750, lineHeight: 1.15, letterSpacing: '-0.025em' },
    h2: { fontSize: '1.44rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.015em' },
    h3: { fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.3 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem' },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          fontVariantNumeric: 'lining-nums tabular-nums',
          scrollbarColor: `${slate[400]} ${slate[50]}`,
        },
        body: { caretColor: trackBlue },
        '::selection': { backgroundColor: alpha(trackBlue, 0.2), color: slate[900] },
        ':focus-visible': focusRing,
      },
    },
    MuiButtonBase: {
      styleOverrides: { root: { '&.Mui-focusVisible': focusRing } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44 } },
    },
    MuiOutlinedInput: {
      styleOverrides: { notchedOutline: { borderColor: slate[400] } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${slate[200]}`, height: 44 },
        head: {
          color: slate[600],
          fontSize: '0.75rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.02em',
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: { root: { minWidth: 0, paddingInline: 4 } },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: ({ theme }) => ({
          [theme.breakpoints.down('md')]: { bottom: 'calc(72px + env(safe-area-inset-bottom))' },
        }),
      },
    },
  },
});

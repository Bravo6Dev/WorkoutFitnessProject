import { createElement } from 'react';
import { alpha, createTheme } from '@mui/material/styles';
import { ChevronDown, CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

declare module '@mui/material/styles' {
  interface TypeBackground { raised: string }
  interface Palette { control: string; record: Palette['primary']; figure: { base: string; muscle: string } }
  interface PaletteOptions { control?: string; record?: PaletteOptions['primary']; figure?: { base: string; muscle: string } }
}

const ground = '#0D0F12';
const surfaceColor = '#171A1F';
const raised = '#20242B';
const line = '#2A2E35';
const control = '#6B7280';
const text = '#F5F7FA';
const muted = '#9CA3AF';
const lime = '#C4F948';
const onLime = '#11150A';
// The unlit body of the muscle figure: silhouette, then muscles.
const figureBase = '#2E343D';
const figureMuscle = '#444C57';

export const pageWidth = { detail: 760, wide: 1120 };
export const railWidth = 88;
export const mobileNavHeight = 56;
// In rem so the bar, and the dock offset with it, grows with the reader's text size.
export const resumeBarHeight = '3.75rem';
export const touchTarget = 44;

/** Height of the bars fixed to the bottom of the screen. AppShell sets it; screens without a shell have none. */
export const dockHeight = 'var(--dock-height, 0px)';

/** The one container treatment: a tonal step up from the ground, with no border or shadow. */
/** Desktop screens tall enough to scroll their panes instead of the whole page. */
export const paneQuery = '@media (min-width: 900px) and (min-height: 600px)';
/** Phones tall enough to keep a screen header in view while the rest scrolls. */
export const stickyHeaderQuery = '@media (max-width: 899.95px) and (min-height: 500px)';

/** Phones held sideways: too short for the artwork and a workout's sets at once. */
export const shortPhoneQuery = '@media (max-width: 899.95px) and (max-height: 499.95px)';

export const surface = { bgcolor: 'background.paper', borderRadius: '16px' } as const;

const easeOut = 'cubic-bezier(.2, .8, .2, 1)';
const focusRing = { outline: `2px solid ${lime}`, outlineOffset: 2 };

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: lime, light: '#D3FF66', dark: '#A6D634', contrastText: onLime },
    record: { main: '#F5B83D', contrastText: '#1A1204' },
    background: { default: ground, paper: surfaceColor, raised },
    text: { primary: text, secondary: muted },
    divider: line,
    control,
    figure: { base: figureBase, muscle: figureMuscle },
    error: { main: '#FF6262', contrastText: ground },
    success: { main: '#3FCFA3', contrastText: ground },
    warning: { main: '#FF9F5A', contrastText: ground },
    info: { main: '#7DB4FF', contrastText: ground },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter Variable", system-ui, sans-serif',
    h1: { fontSize: '1.75rem', fontWeight: 750, lineHeight: 1.15, letterSpacing: '-0.025em', textWrap: 'balance' },
    h2: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.015em' },
    h3: { fontSize: '1.0625rem', fontWeight: 650, lineHeight: 1.3, letterSpacing: '-0.01em' },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.45 },
    caption: { fontSize: '0.8125rem', lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 650, fontSize: '0.9375rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          fontVariantNumeric: 'lining-nums tabular-nums',
          scrollbarColor: `${control} transparent`,
          // Keeps a focused control from being scrolled in behind the bottom bars.
          scrollPaddingBottom: `calc(${dockHeight} + 16px)`,
        },
        body: { caretColor: lime },
        '::selection': { backgroundColor: alpha(lime, 0.3) },
        ':focus-visible': focusRing,
        '.lucide': { width: 20, height: 20, strokeWidth: 1.75, flexShrink: 0 },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '1ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '1ms !important',
            scrollBehavior: 'auto !important',
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: { root: { '&.Mui-focusVisible': focusRing } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: touchTarget,
          padding: '8px 16px',
          transition: `background-color 160ms, border-color 160ms, color 160ms, transform 120ms ${easeOut}`,
          '&:active': { transform: 'scale(0.98)' },
        },
        containedPrimary: { '&:hover': { backgroundColor: '#D3FF66' } },
        outlinedPrimary: { borderColor: control, color: text, '&:hover': { borderColor: text, backgroundColor: 'transparent' } },
        textPrimary: { color: text, '&:hover': { backgroundColor: raised } },
      },
      // The quiet filled button: a choice or adjustment that must not compete with the lime action.
      variants: [{ props: { color: 'inherit', variant: 'contained' }, style: { backgroundColor: raised, color: text, '&:hover': { backgroundColor: line } } }],
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: 12, '&:hover': { backgroundColor: raised } } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16, border: `1px solid ${line}` } } },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.015em' } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '8px 24px 20px' } } },
    MuiMenu: { styleOverrides: { paper: { backgroundColor: raised, border: `1px solid ${line}` } } },
    MuiMenuItem: { styleOverrides: { root: { minHeight: touchTarget } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: line, color: text, fontSize: '0.8125rem', borderRadius: 8 } } },
    MuiOutlinedInput: {
      styleOverrides: { notchedOutline: { borderColor: control } },
    },
    MuiSelect: { defaultProps: { IconComponent: ChevronDown } },
    MuiChip: {
      styleOverrides: { root: { backgroundColor: raised, color: muted, fontWeight: 550, fontSize: '0.8125rem' } },
    },
    MuiAlert: {
      defaultProps: {
        iconMapping: {
          error: createElement(CircleAlert),
          success: createElement(CircleCheck),
          warning: createElement(TriangleAlert),
          info: createElement(Info),
        },
        // Wrapped because MUI passes its own props, which Lucide would put on the svg.
        slots: { closeIcon: () => createElement(X) },
      },
      styleOverrides: {
        root: { borderRadius: 12 },
        standard: { backgroundColor: raised, color: text },
        // The close button only: a full touch target that does not make the alert much taller.
        action: { '& .MuiIconButton-root': { width: touchTarget, height: touchTarget, marginBlock: -4 } },
      },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: raised }, rectangular: { borderRadius: 16 } } },
    MuiTableContainer: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${line}`, height: touchTarget, 'tbody tr:last-of-type > &': { borderBottom: 0 } },
        head: { color: muted, fontSize: '0.8125rem', fontWeight: 600 },
      },
    },
    MuiBottomNavigation: { styleOverrides: { root: { backgroundColor: 'transparent' } } },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: { minWidth: 0, paddingInline: 4, gap: 4, color: muted },
        // Capped so five labels still fit side by side at large text sizes.
        label: { fontSize: 'min(0.75rem, 15px)', fontWeight: 550, '&.Mui-selected': { fontSize: 'min(0.75rem, 15px)', fontWeight: 700 } },
      },
    },
    MuiSnackbar: {
      styleOverrides: { root: ({ theme }) => ({ [theme.breakpoints.down('md')]: { bottom: `calc(${dockHeight} + 16px)` }, [theme.breakpoints.up('md')]: { bottom: `calc(${dockHeight} + 24px)` } }) },
    },
  },
});

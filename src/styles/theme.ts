import { createTheme } from '@mui/material/styles'

/** "Mesa de estúdio" design tokens — see docs/superpowers/specs/2026-12-03-mesa-de-estudio-design.md. */
export const colors = {
  ink: '#1a1a1a',
  paper: '#f4f0e8',
  dot: '#d6cfc2',
  muted: '#a9a395',
  accent: '#ff5b2e',
  yellow: '#ffd34d',
  mint: '#7fd1b9',
  lilac: '#b9a7f5',
  sky: '#8ec5ff',
  white: '#ffffff',
  text2: '#444444',
} as const

export const fonts = {
  display: "'Fraunces', Georgia, serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
  body: "'Roboto', 'Helvetica', 'Arial', sans-serif",
} as const

/** Flat offset shadow (no blur): the printed-poster look of the direction. */
export const hardShadow = (px = 6) => `${px}px ${px}px 0 ${colors.ink}`

export const TOPBAR_HEIGHT = 44
/** Space reserved at the bottom of the desktop for the floating dock (incl. margin). */
export const DOCK_HEIGHT = 100
/** On phones the dock is a flush strip at the bottom. */
export const DOCK_HEIGHT_MOBILE = 82
export const MOBILE = '@media (max-width: 767px)'

export const paperBackground = `
  background-color: ${colors.paper};
  background-image: radial-gradient(${colors.dot} 1px, transparent 1px);
  background-size: 16px 16px;
`

export const muiTheme = createTheme({
  palette: {
    primary: { main: colors.ink, contrastText: colors.paper },
    secondary: { main: colors.accent, contrastText: colors.ink },
    warning: { main: '#b85c00' },
    text: { primary: colors.ink, secondary: colors.text2 },
  },
  shape: { borderRadius: 8 },
  typography: { fontFamily: fonts.body },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: 999, fontWeight: 500 },
        outlined: { borderWidth: 1.5, '&:hover': { borderWidth: 1.5 } },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 999, fontFamily: fonts.mono, fontSize: 12 } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { border: `2px solid ${colors.ink}`, boxShadow: hardShadow(4), borderRadius: 8 },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: colors.ink, fontFamily: fonts.mono, fontSize: 11 } },
    },
  },
})

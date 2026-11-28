import { createTheme, type Theme } from '@mui/material/styles'
import type { ThemeMode } from './ThemeContext'

/** OWJIFY visual system: midnight navy + indigo + cool aqua. */
export function getTheme(mode: ThemeMode = 'dark'): Theme {
  const isDark = mode === 'dark'
  const palette = isDark
    ? {
        primary: '#9B8CFF',
        primaryDark: '#8171F0',
        secondary: '#55C7D9',
        background: '#0D1528',
        paper: '#15213A',
        elevated: '#1C2B48',
        input: '#111D33',
        text: '#F4F5FF',
        muted: '#AAB5CB',
        divider: 'rgba(174, 188, 224, 0.14)',
      }
    : {
        primary: '#6257D9',
        primaryDark: '#5146B8',
        secondary: '#168FA5',
        background: '#F4F6FC',
        paper: '#FFFFFF',
        elevated: '#EDF0FA',
        input: '#FFFFFF',
        text: '#19243B',
        muted: '#65718A',
        divider: 'rgba(71, 83, 119, 0.15)',
      }

  return createTheme({
    direction: 'ltr',
    palette: {
      mode,
      primary: {
        main: palette.primary,
        dark: palette.primaryDark,
        light: isDark ? '#C9C2FF' : '#8177E8',
        contrastText: isDark ? '#17152B' : '#FFFFFF',
      },
      secondary: { main: palette.secondary },
      background: { default: palette.background, paper: palette.paper },
      text: { primary: palette.text, secondary: palette.muted },
      divider: palette.divider,
      error: { main: '#F27F9A' },
      success: { main: '#43B99A' },
      warning: { main: '#E7B96B' },
      info: { main: '#55C7D9' },
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Inter", "Vazirmatn", "Segoe UI", sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1.08 },
      h2: { fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.12 },
      h3: { fontWeight: 780, letterSpacing: '-0.04em' },
      h4: { fontWeight: 780, letterSpacing: '-0.035em' },
      h5: { fontWeight: 740, letterSpacing: '-0.025em' },
      h6: { fontWeight: 720, letterSpacing: '-0.02em' },
      body1: { lineHeight: 1.7 },
      body2: { lineHeight: 1.65 },
      button: { textTransform: 'none', fontWeight: 700, letterSpacing: '-0.01em' },
    },
    shape: { borderRadius: 14 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: palette.background, color: palette.text },
          '::selection': {
            backgroundColor: isDark ? 'rgba(155, 140, 255, 0.32)' : 'rgba(98, 87, 217, 0.20)',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? 'rgba(13, 21, 40, 0.94)' : 'rgba(255, 255, 255, 0.94)',
            color: palette.text,
            borderBottom: `1px solid ${palette.divider}`,
            backdropFilter: 'blur(14px)',
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: palette.paper,
            border: `1px solid ${palette.divider}`,
            borderRadius: 18,
            boxShadow: isDark ? '0 16px 42px rgba(0, 0, 0, 0.20)' : '0 12px 36px rgba(40, 53, 95, 0.07)',
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 12, minHeight: 44, paddingInline: 18, fontWeight: 700 },
          containedPrimary: {
            color: isDark ? '#17152B' : '#FFFFFF',
            boxShadow: isDark ? '0 7px 22px rgba(155, 140, 255, 0.18)' : '0 7px 22px rgba(98, 87, 217, 0.16)',
            '&:hover': { backgroundColor: palette.primaryDark, boxShadow: '0 10px 26px rgba(98, 87, 217, 0.20)' },
          },
          outlined: { borderColor: palette.divider },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: palette.input,
            '& fieldset': { borderColor: palette.divider },
            '&:hover fieldset': { borderColor: isDark ? 'rgba(155, 140, 255, 0.55)' : 'rgba(98, 87, 217, 0.48)' },
            '&.Mui-focused fieldset': { borderColor: palette.primary, borderWidth: 1.5 },
          },
          input: { padding: '14px 15px' },
        },
      },
      MuiInputLabel: { styleOverrides: { root: { color: palette.muted } } },
      MuiFormLabel: { styleOverrides: { root: { color: palette.muted, fontWeight: 650 } } },
      MuiCheckbox: { styleOverrides: { root: { color: palette.muted, '&.Mui-checked': { color: palette.primary } } } },
      MuiRadio: { styleOverrides: { root: { color: palette.muted, '&.Mui-checked': { color: palette.primary } } } },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': { color: palette.primary },
            '&.Mui-checked + .MuiSwitch-track': { backgroundColor: palette.primary },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: palette.divider },
          head: { color: palette.muted, fontWeight: 750, fontSize: '.76rem', letterSpacing: '.045em' },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 20, border: `1px solid ${palette.divider}`, backgroundImage: 'none', backgroundColor: palette.paper },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: 9, fontWeight: 700 } } },
      MuiTooltip: { styleOverrides: { tooltip: { fontSize: '.76rem', fontWeight: 650, borderRadius: 8 } } },
      MuiAccordion: {
        styleOverrides: {
          root: { border: `1px solid ${palette.divider}`, borderRadius: '14px !important', overflow: 'hidden', '&:before': { display: 'none' } },
        },
      },
    },
  })
}

export const theme = getTheme('dark')

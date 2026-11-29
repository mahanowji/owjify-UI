import { createTheme, type Theme } from '@mui/material/styles'
import type { ThemeMode } from './ThemeContext'

export function getTheme(mode: ThemeMode = 'dark'): Theme {
  const isDark = mode === 'dark'

  return createTheme({
    direction: 'ltr',
    palette: {
      mode,
      primary: {
        main: isDark ? '#8b5cf6' : '#6d28d9',
        light: isDark ? '#a78bfa' : '#8b5cf6',
        dark: isDark ? '#7c3aed' : '#5b21b6',
        contrastText: '#ffffff',
      },
      secondary: {
        main: isDark ? '#a78bfa' : '#7c3aed',
        light: isDark ? '#c4b5fd' : '#a78bfa',
        dark: isDark ? '#6d28d9' : '#5b21b6',
        contrastText: '#ffffff',
      },
      background: {
        default: isDark ? '#070b14' : '#f8fafc',
        paper: isDark ? '#0d1527' : '#ffffff',
      },
      text: {
        primary: isDark ? '#f8fafc' : '#0f172a',
        secondary: isDark ? '#94a3b8' : '#475569',
      },
      divider: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
      error: {
        main: '#f43f5e',
        contrastText: '#ffffff',
      },
      warning: {
        main: '#f59e0b',
        contrastText: '#ffffff',
      },
      info: {
        main: '#38bdf8',
        contrastText: '#ffffff',
      },
      success: {
        main: '#10b981',
        contrastText: '#ffffff',
      },
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.03em' },
      h2: { fontWeight: 800, letterSpacing: '-0.025em' },
      h3: { fontWeight: 750, letterSpacing: '-0.02em' },
      h4: { fontWeight: 750, letterSpacing: '-0.02em' },
      h5: { fontWeight: 700, letterSpacing: '-0.015em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 600, letterSpacing: '-0.01em' },
      subtitle2: { fontWeight: 600 },
      body1: { letterSpacing: '-0.005em' },
      body2: { letterSpacing: '-0.005em' },
      button: { textTransform: 'none', fontWeight: 700, letterSpacing: '0.01em' },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#070b14' : '#f8fafc',
            color: isDark ? '#f8fafc' : '#0f172a',
            transition: 'background-color 0.25s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'medium' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: isDark ? '#090e1b' : '#ffffff',
            '& fieldset': { borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#cbd5e1' },
            '&:hover fieldset': { borderColor: isDark ? 'rgba(255, 255, 255, 0.25)' : '#94a3b8' },
            '&.Mui-focused fieldset': {
              borderColor: isDark ? '#8b5cf6' : '#6d28d9',
              borderWidth: 1.5,
            },
          },
          input: { padding: '14px 14px' },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { color: isDark ? '#94a3b8' : '#64748b' },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: {
            color: isDark ? '#cbd5e1' : '#334155',
            fontSize: '0.86rem',
            fontWeight: 600,
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            color: isDark ? '#475569' : '#94a3b8',
            '&.Mui-checked': { color: isDark ? '#8b5cf6' : '#6d28d9' },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            minHeight: 44,
            fontWeight: 700,
            letterSpacing: '0.01em',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          },
          containedPrimary: {
            backgroundColor: isDark ? '#7c3aed' : '#6d28d9',
            backgroundImage: isDark
              ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
              : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
            color: '#ffffff',
            boxShadow: isDark ? '0 4px 14px 0 rgba(124, 58, 237, 0.35)' : '0 4px 12px 0 rgba(109, 40, 217, 0.25)',
            '&:hover': {
              backgroundColor: isDark ? '#6d28d9' : '#5b21b6',
              backgroundImage: 'none',
              boxShadow: isDark ? '0 6px 20px 0 rgba(124, 58, 237, 0.45)' : '0 6px 16px 0 rgba(109, 40, 217, 0.35)',
            },
            '&.Mui-disabled': {
              backgroundColor: isDark ? '#261a3d' : '#ede9fe',
              color: isDark ? '#6b5490' : '#a78bfa',
              backgroundImage: 'none',
              boxShadow: 'none',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#0d1527' : '#ffffff',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0'}`,
            borderRadius: 16,
            boxShadow: isDark
              ? '0 4px 20px -2px rgba(0, 0, 0, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
            transition: 'background-color 0.25s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.25s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0'}`,
            backgroundColor: isDark ? '#0d1527' : '#ffffff',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#f1f5f9',
            padding: '14px 18px',
          },
          head: {
            backgroundColor: isDark ? '#090e1b' : '#f8fafc',
            fontWeight: 750,
            fontSize: '0.78rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: isDark ? '#94a3b8' : '#64748b',
          },
        },
      },
    },
  })
}

export const theme = getTheme('dark')

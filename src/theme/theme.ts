import { createTheme, type Theme } from '@mui/material/styles'
import type { ThemeMode } from './ThemeContext'

export function getTheme(mode: ThemeMode = 'dark'): Theme {
  const isDark = mode === 'dark'

  return createTheme({
    direction: 'ltr',
    palette: {
      mode,
      primary: {
        main: isDark ? '#a855f7' : '#7c3aed',
        light: isDark ? '#c084fc' : '#8b5cf6',
        dark: isDark ? '#7c3aed' : '#6d28d9',
        contrastText: '#ffffff',
      },
      secondary: {
        main: isDark ? '#c084fc' : '#a855f7',
        light: isDark ? '#e9d5ff' : '#c084fc',
        dark: isDark ? '#9333ea' : '#7e22ce',
        contrastText: '#ffffff',
      },
      background: {
        default: isDark ? '#080c18' : '#f8fafc',
        paper: isDark ? '#0f172a' : '#ffffff',
      },
      text: {
        primary: isDark ? '#f8fafc' : '#0f172a',
        secondary: isDark ? '#94a3b8' : '#475569',
      },
      divider: isDark ? '#1e293b' : '#e2e8f0',
      error: {
        main: '#fb7185',
        contrastText: '#ffffff',
      },
      warning: {
        main: '#fb923c',
        contrastText: '#ffffff',
      },
      info: {
        main: '#38bdf8',
        contrastText: '#ffffff',
      },
      success: {
        main: isDark ? '#34d399' : '#10b981',
        contrastText: '#ffffff',
      },
    },
    typography: {
      fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
      button: { textTransform: 'none', fontWeight: 700 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '*, *::before, *::after': {
            transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          },
          body: {
            backgroundColor: isDark ? '#080c18' : '#f8fafc',
            color: isDark ? '#f8fafc' : '#0f172a',
            transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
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
            backgroundColor: isDark ? '#0b1120' : '#ffffff',
            '& fieldset': { borderColor: isDark ? '#1e293b' : '#cbd5e1' },
            '&:hover fieldset': { borderColor: isDark ? '#334155' : '#94a3b8' },
            '&.Mui-focused fieldset': {
              borderColor: isDark ? '#a855f7' : '#7c3aed',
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
            '&.Mui-checked': { color: isDark ? '#a855f7' : '#7c3aed' },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10, minHeight: 48, fontWeight: 750 },
          containedPrimary: {
            backgroundColor: isDark ? '#a855f7' : '#7c3aed',
            color: '#ffffff',
            '&:hover': {
              backgroundColor: isDark ? '#9333ea' : '#6d28d9',
            },
            '&.Mui-disabled': {
              backgroundColor: isDark ? '#3b2164' : '#ddd6fe',
              color: isDark ? '#7e64a8' : '#8b5cf6',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
            border: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
            transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
    },
  })
}

export const theme = getTheme('dark')

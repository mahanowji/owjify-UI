import { createTheme, type Theme } from '@mui/material/styles'
import type { ThemeMode } from './ThemeContext'

export function getTheme(mode: ThemeMode = 'dark'): Theme {
  const isDark = mode === 'dark'

  return createTheme({
    direction: 'ltr',
    palette: {
      mode,
      primary: {
        main: isDark ? '#8B5CF6' : '#6D28D9',
        contrastText: isDark ? '#FFFFFF' : '#ffffff',
      },
      secondary: {
        main: isDark ? '#38BDF8' : '#0284C7',
      },
      background: {
        default: isDark ? '#080D25' : '#F5F5FF',
        paper: isDark ? '#101936' : '#ffffff',
      },
      text: {
        primary: isDark ? '#F5F6FF' : '#111936',
        secondary: isDark ? '#A6B0D0' : '#596582',
      },
      divider: isDark ? '#202B50' : '#DCE1F5',
      error: { main: '#fb7185' },
      success: { main: '#16A34A' },
    },
    typography: {
      fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
      button: { textTransform: 'none', fontWeight: 700 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#080D25' : '#F5F5FF',
            color: isDark ? '#F5F6FF' : '#111936',
            transition: 'background-color 420ms ease, color 420ms ease',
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
            backgroundColor: isDark ? '#0B1230' : '#ffffff',
            '& fieldset': { borderColor: isDark ? '#303B63' : '#D0D7EF' },
            '&:hover fieldset': { borderColor: isDark ? '#59658F' : '#8B96BD' },
            '&.Mui-focused fieldset': {
              borderColor: isDark ? '#8B5CF6' : '#6D28D9',
              borderWidth: 1.5,
            },
          },
          input: { padding: '14px 14px' },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { color: isDark ? '#A6B0D0' : '#596582' },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: {
            color: isDark ? '#D5D9F0' : '#373451',
            fontSize: '0.86rem',
            fontWeight: 600,
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            color: isDark ? '#737FA8' : '#8B96BD',
            '&.Mui-checked': { color: isDark ? '#8B5CF6' : '#6D28D9' },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10, minHeight: 48, fontWeight: 750 },
          containedPrimary: {
            backgroundColor: isDark ? '#8B5CF6' : '#6D28D9',
            color: isDark ? '#FFFFFF' : '#ffffff',
            '&:hover': {
              backgroundColor: isDark ? '#A78BFA' : '#6D28D9',
            },
            '&.Mui-disabled': {
              backgroundColor: isDark ? '#3C3260' : '#E5DDF8',
              color: isDark ? '#C8B8F5' : '#77708E',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#101936' : '#ffffff',
            border: `1px solid ${isDark ? '#202B50' : '#DCE1F5'}`,
          },
        },
      },
    },
  })
}

export const theme = getTheme('dark')

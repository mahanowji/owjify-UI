import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  direction: 'ltr',
  palette: {
    mode: 'dark',
    primary: { main: '#a3e635', contrastText: '#10140c' },
    background: { default: '#090b09', paper: '#111511' },
    text: { primary: '#f2f5ef', secondary: '#929b90' },
    error: { main: '#fb7185' },
    success: { main: '#a3e635' },
  },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'medium' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#0c100d',
          '& fieldset': { borderColor: '#29312a' },
          '&:hover fieldset': { borderColor: '#56634f' },
          '&.Mui-focused fieldset': { borderColor: '#a3e635', borderWidth: 1 },
        },
        input: { padding: '14px 14px' },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: '#929b90' } } },
    MuiFormLabel: { styleOverrides: { root: { color: '#c7cec3', fontSize: '0.86rem', fontWeight: 600 } } },
    MuiRadio: { styleOverrides: { root: { color: '#64705e', '&.Mui-checked': { color: '#a3e635' } } } },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, minHeight: 50, fontWeight: 750 },
        containedPrimary: { '&:hover': { backgroundColor: '#b8f45a' }, '&.Mui-disabled': { backgroundColor: '#52623a', color: '#18200f' } },
      },
    },
  },
})

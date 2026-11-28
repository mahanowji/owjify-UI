import { useMemo, type PropsWithChildren } from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '../../lib/queryClient'
import { getTheme } from '../../theme/theme'
import { AuthProvider } from '../../features/auth/context/AuthContext'
import { ThemeModeProvider, useThemeMode } from '../../theme/ThemeContext'

function ThemedApp({ children }: PropsWithChildren) {
  const { mode } = useThemeMode()
  const currentTheme = useMemo(() => getTheme(mode), [mode])

  return (
    <ThemeProvider theme={currentTheme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeModeProvider>
      <ThemedApp>{children}</ThemedApp>
    </ThemeModeProvider>
  )
}

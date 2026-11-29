import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemeMode = 'dark' | 'light'

interface ThemeContextType {
  mode: ThemeMode
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
})

const STORAGE_KEY = 'owjify_theme_mode'

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') {
        return saved
      }
    } catch {
      // ignore local storage errors
    }
    return 'dark'
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // ignore
    }
    document.documentElement.setAttribute('data-theme', mode)
    document.documentElement.style.colorScheme = mode
    if (mode === 'light') {
      document.body.classList.add('light-mode')
      document.body.classList.remove('dark-mode')
    } else {
      document.body.classList.add('dark-mode')
      document.body.classList.remove('light-mode')
    }
  }, [mode])

  const toggleTheme = () => {
    setModeState(prev => (prev === 'dark' ? 'light' : 'dark'))
  }

  const setTheme = (newMode: ThemeMode) => {
    setModeState(newMode)
  }

  const value = useMemo(() => ({ mode, toggleTheme, setTheme }), [mode])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useThemeMode() {
  return useContext(ThemeContext)
}

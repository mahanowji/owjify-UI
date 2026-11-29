import { IconButton, Tooltip } from '@mui/material'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import { useThemeMode } from '../../theme/ThemeContext'

interface ThemeToggleButtonProps {
  size?: 'small' | 'medium'
  className?: string
}

export function ThemeToggleButton({ size = 'medium', className }: ThemeToggleButtonProps) {
  const { mode, toggleTheme } = useThemeMode()
  const isDark = mode === 'dark'

  return (
    <Tooltip title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'} arrow>
      <IconButton
        onClick={toggleTheme}
        size={size}
        className={className}
        aria-label="Toggle light or dark theme"
        sx={{
          color: isDark ? '#38bdf8' : '#7c3aed',
          bgcolor: isDark ? 'rgba(56, 189, 248, 0.1)' : 'rgba(124, 58, 237, 0.08)',
          border: '1px solid',
          borderColor: isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(124, 58, 237, 0.2)',
          borderRadius: '10px',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            bgcolor: isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(124, 58, 237, 0.16)',
            transform: 'scale(1.05)',
          },
        }}
      >
        {isDark ? (
          <LightModeOutlinedIcon sx={{ fontSize: size === 'small' ? 18 : 20 }} />
        ) : (
          <DarkModeOutlinedIcon sx={{ fontSize: size === 'small' ? 18 : 20 }} />
        )}
      </IconButton>
    </Tooltip>
  )
}

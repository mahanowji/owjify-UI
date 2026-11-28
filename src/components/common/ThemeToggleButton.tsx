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
          color: isDark ? 'var(--accent-brand)' : 'var(--accent-brand-hover)',
          bgcolor: isDark ? 'rgba(155, 140, 255, 0.08)' : 'rgba(98, 87, 217, 0.1)',
          border: '1px solid',
          borderColor: isDark ? 'rgba(155, 140, 255, 0.2)' : 'rgba(98, 87, 217, 0.25)',
          borderRadius: '10px',
          transition: 'none',
          '&:hover': {
            bgcolor: isDark ? 'rgba(155, 140, 255, 0.16)' : 'rgba(98, 87, 217, 0.18)',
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

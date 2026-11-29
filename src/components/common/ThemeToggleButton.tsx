import { IconButton, Tooltip } from '@mui/material'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import { useThemeMode } from '../../theme/ThemeContext'

interface ThemeToggleButtonProps {
  size?: 'small' | 'medium'
  className?: string
  tone?: 'default' | 'inverse'
}

export function ThemeToggleButton({ size = 'medium', className, tone = 'default' }: ThemeToggleButtonProps) {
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
          color: tone === 'inverse' ? '#FFFFFF' : (isDark ? '#8B5CF6' : '#6D28D9'),
          bgcolor: tone === 'inverse' ? 'rgba(255,255,255,0.12)' : (isDark ? 'rgba(139, 92, 246, 0.08)' : 'rgba(109, 40, 217, 0.1)'),
          border: '1px solid',
          borderColor: tone === 'inverse' ? 'rgba(255,255,255,0.25)' : (isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(109, 40, 217, 0.25)'),
          borderRadius: '10px',
          transition: 'all 0.2s ease',
          '&:hover': {
            bgcolor: tone === 'inverse' ? 'rgba(255,255,255,0.2)' : (isDark ? 'rgba(139, 92, 246, 0.16)' : 'rgba(109, 40, 217, 0.18)'),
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

import { useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Tooltip,
} from '@mui/material'

import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'
import { resolveMediaUrl } from '../../../lib/media'

const drawerWidth = 260
const collapsedWidth = 76

function OwjifyLogo() {
  return (
    <img
      src="/logo.png"
      alt="OWJIFY logo"
      width="34"
      height="34"
      style={{
        objectFit: 'contain',
        display: 'block',
      }}
    />
  )
}

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardOutlinedIcon />, end: true },
  { label: 'User Directory', path: '/admin/users', icon: <PeopleAltOutlinedIcon /> },
  { label: 'Verifications', path: '/admin/verifications', icon: <VerifiedUserOutlinedIcon /> },
  { label: 'Reports Moderation', path: '/admin/reports', icon: <ReportProblemOutlinedIcon /> },
  { label: 'Support Helpdesk', path: '/admin/support', icon: <SupportAgentOutlinedIcon /> },
  { label: 'Categories & Skills', path: '/admin/categories', icon: <CategoryOutlinedIcon /> },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: <HistoryOutlinedIcon /> },
  { label: 'Platform Settings', path: '/admin/settings', icon: <SettingsOutlinedIcon /> },
  { label: 'Admin Profile', path: '/admin/profile', icon: <AccountCircleOutlinedIcon /> },
]

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopOpen, setDesktopOpen] = useState(true)

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleDrawerToggle = () => {
    setMobileOpen(prev => !prev)
  }

  const handleDesktopToggle = () => {
    setDesktopOpen(prev => !prev)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const drawerContent = (compact = false) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--bg-surface)'),
        borderRight: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        transition: 'background-color 0.2s ease',
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          p: compact ? 2 : 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: compact ? 'center' : 'flex-start',
          gap: 1.5,
          minHeight: 77,
          whiteSpace: 'nowrap',
        }}
      >
        <OwjifyLogo />

        {!compact && (
          <Box>
            <Typography
              sx={{
                fontWeight: 850,
                fontSize: '1.1rem',
                letterSpacing: '0.12em',
                color: 'text.primary',
                lineHeight: 1.1,
              }}
            >
              OWJIFY
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: 'divider' }} />

      {/* Navigation */}
      <List sx={{ px: compact ? 1 : 1.5, py: 2, flex: 1 }}>
        {navItems.map(item => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.8 }}>
            <Tooltip
              title={compact ? item.label : ''}
              placement="right"
              arrow
            >
              <ListItemButton
                component={NavLink}
                to={item.path}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                sx={{
                  borderRadius: '10px',
                  py: 1.2,
                  px: compact ? 0 : 1.8,
                  justifyContent: compact ? 'center' : 'flex-start',
                  color: 'text.secondary',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.06)' : 'rgba(109, 40, 217, 0.08)'),
                    color: 'text.primary',
                    '& .MuiListItemIcon-root': {
                      color: theme => (theme.palette.mode === 'dark' ? '#8B5CF6' : '#6D28D9'),
                    },
                  },
                  '&.active': {
                    bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.12)' : 'rgba(109, 40, 217, 0.14)'),
                    color: theme => (theme.palette.mode === 'dark' ? '#8B5CF6' : '#6D28D9'),
                    fontWeight: 700,
                    border: '1px solid',
                    borderColor: theme => (theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.25)' : 'rgba(109, 40, 217, 0.3)'),
                    '& .MuiListItemIcon-root': {
                      color: theme => (theme.palette.mode === 'dark' ? '#8B5CF6' : '#6D28D9'),
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: compact ? 0 : 38,
                    color: 'inherit',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                {!compact && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.88rem',
                      fontWeight: 'inherit',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: 'divider' }} />

      {/* Footer Profile */}
      <Box
        sx={{
          p: compact ? 1.5 : 2,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-app)' : 'var(--bg-panel)'),
          transition: 'background-color 0.2s ease',
        }}
      >
        <Tooltip
          title={compact ? (user?.fullName || 'Administrator') : ''}
          placement="right"
        >
          <Box
            component={Link}
            to="/admin/profile"
            onClick={() => setMobileOpen(false)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: compact ? 'center' : 'flex-start',
              gap: 1.5,
              mb: 1.5,
              textDecoration: 'none',
              borderRadius: '10px',
              p: 0.5,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.08)' : 'rgba(109, 40, 217, 0.08)'),
              },
            }}
          >
            <Avatar
              src={resolveMediaUrl(user?.avatarUrl)}
              sx={{
                width: 38,
                height: 38,
                bgcolor: theme => (theme.palette.mode === 'dark' ? '#8B5CF6' : '#6D28D9'),
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              {user?.fullName?.charAt(0) || 'A'}
            </Avatar>

            {!compact && (
              <Box sx={{ overflow: 'hidden' }}>
                <Typography
                  sx={{
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: 'text.primary',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {user?.fullName || 'Administrator'}
                </Typography>

                <Typography
                  sx={{
                    fontSize: '0.74rem',
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {user?.email || 'admin@owjify.com'}
                </Typography>
              </Box>
            )}
          </Box>
        </Tooltip>

        <Box
          sx={{
            display: 'flex',
            flexDirection: compact ? 'column' : 'row',
            gap: 1,
          }}
        >
          <Tooltip title="Visit Website" placement="right">
            <ListItemButton
              component={Link}
              to="/"
              target="_blank"
              sx={{
                borderRadius: '8px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-surface)' : 'var(--bg-surface)'),
                color: 'text.secondary',
                py: 0.8,
                minWidth: 0,
                justifyContent: 'center',
                '&:hover': {
                  color: 'primary.main',
                  borderColor: 'primary.main',
                },
              }}
            >
              <OpenInNewOutlinedIcon sx={{ fontSize: 16 }} />
            </ListItemButton>
          </Tooltip>

          <Tooltip title="Log Out" placement="right">
            <ListItemButton
              onClick={handleLogout}
              sx={{
                borderRadius: '8px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-surface)' : 'var(--bg-surface)'),
                color: '#fb7185',
                py: 0.8,
                flex: compact ? 'none' : 1,
                minWidth: 0,
                justifyContent: 'center',
                gap: 1,
                '&:hover': {
                  bgcolor: 'rgba(251, 113, 133, 0.1)',
                  borderColor: '#fb7185',
                },
              }}
            >
              <LogoutOutlinedIcon sx={{ fontSize: 16 }} />

              {!compact && (
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  Log Out
                </Typography>
              )}
            </ListItemButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  )

  const currentDrawerWidth = desktopOpen ? drawerWidth : collapsedWidth

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />

      {/* Top Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: {
            sm: `calc(100% - ${currentDrawerWidth}px)`,
          },
          ml: {
            sm: `${currentDrawerWidth}px`,
          },
          background: theme => (theme.palette.mode === 'dark'
            ? 'linear-gradient(105deg, rgba(29, 18, 62, 0.98), rgba(59, 28, 120, 0.96))'
            : 'linear-gradient(105deg, #6D28D9, #7C3AED)'),
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'rgba(167, 139, 250, 0.35)',
          color: '#FFFFFF',
          transition: 'width 0.25s ease, margin-left 0.25s ease, background 0.3s ease, color 0.3s ease',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* Mobile Toggle */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{
                mr: 2,
                display: { xs: 'inline-flex', sm: 'none' },
                color: '#FFFFFF',
              }}
            >
              <MenuIcon />
            </IconButton>

            {/* Desktop Toggle */}
            <IconButton
              color="inherit"
              aria-label="toggle sidebar"
              onClick={handleDesktopToggle}
              sx={{
                mr: 2,
                display: { xs: 'none', sm: 'inline-flex' },
                color: '#FFFFFF',
                '&:hover': {
                  color: '#FFFFFF',
                  bgcolor: 'rgba(255,255,255,0.12)',
                },
              }}
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 750,
                fontSize: '1.05rem',
                color: '#FFFFFF',
              }}
            >
              Admin Operations Center
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ThemeToggleButton size="small" tone="inverse" />
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            bgcolor: 'background.paper',
          },
        }}
      >
        {drawerContent(false)}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: currentDrawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: currentDrawerWidth,
            overflowX: 'hidden',
            bgcolor: 'background.paper',
            transition: 'width 0.25s ease',
          },
        }}
      >
        {drawerContent(!desktopOpen)}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2.5, sm: 4 },
          width: {
            sm: `calc(100% - ${currentDrawerWidth}px)`,
          },
          minWidth: 0,
          mt: 8,
          bgcolor: 'background.default',
          minHeight: 'calc(100vh - 64px)',
          transition: 'width 0.25s ease, background-color 0.2s ease',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}

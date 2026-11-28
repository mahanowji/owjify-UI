
import { useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Chip,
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
import MenuIcon from '@mui/icons-material/Menu'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'

const drawerWidth = 260
const collapsedWidth = 76

function OwjifyLogo() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OWJIFY logo"
      role="img"
    >
      <g transform="translate(0, 6)">
        <path d="M24 4L44 20L24 44L4 20L24 4Z" fill="url(#owjify-gradient)" />
        <path d="M24 10L36 20L24 36L12 20L24 10Z" fill="#10140E" />
        <path d="M24 16L29 20L24 28L19 20L24 16Z" fill="#A3E635" />
      </g>
      <defs>
        <linearGradient id="owjify-gradient" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A3E635" />
          <stop offset="1" stopColor="#4D7C0F" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardOutlinedIcon />, end: true },
  { label: 'User Directory', path: '/admin/users', icon: <PeopleAltOutlinedIcon /> },
  { label: 'Verifications', path: '/admin/verifications', icon: <VerifiedUserOutlinedIcon /> },
  { label: 'Categories & Skills', path: '/admin/categories', icon: <CategoryOutlinedIcon /> },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: <HistoryOutlinedIcon /> },
  { label: 'Platform Settings', path: '/admin/settings', icon: <SettingsOutlinedIcon /> },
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
        bgcolor: '#0d110d',
        borderRight: '1px solid #222a21',
        overflow: 'hidden',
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
                color: '#f2f5ef',
                lineHeight: 1.1,
              }}
            >
              OWJIFY
            </Typography>

            <Chip
              label="ADMIN CONSOLE"
              size="small"
              sx={{
                mt: 0.5,
                height: 18,
                fontSize: '0.62rem',
                fontWeight: 800,
                bgcolor: 'rgba(163, 230, 53, 0.12)',
                color: '#a3e635',
                border: '1px solid rgba(163, 230, 53, 0.25)',
              }}
            />
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: '#1f271e' }} />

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
                  color: '#929b90',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: 'rgba(163, 230, 53, 0.06)',
                    color: '#f2f5ef',
                    '& .MuiListItemIcon-root': {
                      color: '#a3e635',
                    },
                  },
                  '&.active': {
                    bgcolor: 'rgba(163, 230, 53, 0.12)',
                    color: '#a3e635',
                    fontWeight: 700,
                    border: '1px solid rgba(163, 230, 53, 0.25)',
                    '& .MuiListItemIcon-root': {
                      color: '#a3e635',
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

      <Divider sx={{ borderColor: '#1f271e' }} />

      {/* Footer Profile */}
      <Box
        sx={{
          p: compact ? 1.5 : 2,
          bgcolor: '#090c09',
        }}
      >
        <Tooltip
          title={compact ? (user?.fullName || 'Administrator') : ''}
          placement="right"
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: compact ? 'center' : 'flex-start',
              gap: 1.5,
              mb: compact ? 1.5 : 1.5,
            }}
          >
            <Avatar
              src={user?.avatarUrl}
              sx={{
                width: 38,
                height: 38,
                bgcolor: '#a3e635',
                color: '#10140c',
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
                    color: '#f2f5ef',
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
                    color: '#747f72',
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
                border: '1px solid #222a21',
                bgcolor: '#111611',
                color: '#899287',
                py: 0.8,
                minWidth: 0,
                justifyContent: 'center',
                '&:hover': {
                  color: '#a3e635',
                  borderColor: '#a3e635',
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
                border: '1px solid #222a21',
                bgcolor: '#111611',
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
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#090b09' }}>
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
          bgcolor: 'rgba(9, 11, 9, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #1f271e',
          transition: 'width 0.25s ease, margin-left 0.25s ease',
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
                color: '#899287',
                '&:hover': {
                  color: '#a3e635',
                  bgcolor: 'rgba(163, 230, 53, 0.08)',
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
                color: '#f2f5ef',
              }}
            >
              Admin Operations Center
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#a3e635',
                  boxShadow: '0 0 8px #a3e635',
                }}
              />

              <Typography
                sx={{
                  fontSize: '0.78rem',
                  color: '#899287',
                  fontWeight: 600,
                }}
              >
                Server Online
              </Typography>
            </Box>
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
          bgcolor: '#090b09',
          minHeight: 'calc(100vh - 64px)',
          transition: 'width 0.25s ease',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}

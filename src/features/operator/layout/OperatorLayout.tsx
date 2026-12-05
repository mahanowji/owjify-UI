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
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'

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
  { label: 'Operations Overview', path: '/operator', icon: <DashboardOutlinedIcon />, end: true },
  { label: 'Ad Moderation', path: '/operator/advertisements', icon: <CampaignOutlinedIcon /> },
  { label: 'Support Helpdesk', path: '/operator/support', icon: <SupportAgentOutlinedIcon /> },
  { label: 'Reports Moderation', path: '/operator/reports', icon: <ReportProblemOutlinedIcon /> },
  { label: 'Operator Profile', path: '/operator/profile', icon: <AccountCircleOutlinedIcon /> },
]

export function OperatorLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopOpen, setDesktopOpen] = useState(true)

  const { user, role, logout } = useAuth()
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
        bgcolor: 'var(--admin-sidebar-bg)',
        borderRight: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        transition: 'background-color 0.25s ease, border-color 0.25s ease',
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
            <Typography
              sx={{
                fontSize: '0.68rem',
                fontWeight: 700,
                color: 'primary.main',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                mt: 0.3,
              }}
            >
              Support Operator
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
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    bgcolor: 'action.hover',
                    color: 'text.primary',
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                  },
                  '&.active': {
                    background: 'var(--admin-active-bg)',
                    color: 'var(--admin-active-text)',
                    fontWeight: 750,
                    borderLeft: '3px solid',
                    borderColor: 'primary.main',
                    borderTop: '1px solid var(--admin-active-border)',
                    borderBottom: '1px solid var(--admin-active-border)',
                    borderRight: '1px solid var(--admin-active-border)',
                    '& .MuiListItemIcon-root': {
                      color: 'var(--admin-active-icon)',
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
                      fontSize: '0.86rem',
                      fontWeight: 650,
                      letterSpacing: '-0.01em',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}

        {/* If user is Admin, provide quick switcher to Admin Portal */}
        {role === 'Admin' && (
          <ListItem disablePadding sx={{ mb: 0.8, mt: 2 }}>
            <Tooltip title={compact ? 'Switch to Admin Console' : ''} placement="right" arrow>
              <ListItemButton
                component={Link}
                to="/admin"
                sx={{
                  borderRadius: '10px',
                  py: 1.2,
                  px: compact ? 0 : 1.8,
                  justifyContent: compact ? 'center' : 'flex-start',
                  color: '#38bdf8',
                  border: '1px dashed rgba(56, 189, 248, 0.3)',
                  '&:hover': {
                    bgcolor: 'rgba(56, 189, 248, 0.08)',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: compact ? 0 : 38, color: '#38bdf8', justifyContent: 'center' }}>
                  <AdminPanelSettingsOutlinedIcon />
                </ListItemIcon>
                {!compact && (
                  <ListItemText
                    primary="Admin Console"
                    primaryTypographyProps={{
                      fontSize: '0.84rem',
                      fontWeight: 750,
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        )}
      </List>

      <Divider sx={{ borderColor: 'divider' }} />

      {/* User profile footer */}
      <Box sx={{ p: compact ? 1.5 : 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: compact ? 'center' : 'flex-start',
            gap: 1.5,
            p: 1.2,
            borderRadius: '12px',
            bgcolor: 'action.hover',
          }}
        >
          <Avatar
            src={user?.avatarUrl}
            alt={user?.fullName || 'Operator'}
            sx={{
              width: 38,
              height: 38,
              bgcolor: 'primary.main',
              color: '#ffffff',
              fontSize: '0.9rem',
              fontWeight: 800,
            }}
          >
            {user?.fullName?.charAt(0) || 'O'}
          </Avatar>

          {!compact && (
            <Box sx={{ overflow: 'hidden', flex: 1 }}>
              <Typography
                sx={{
                  fontWeight: 750,
                  fontSize: '0.84rem',
                  color: 'text.primary',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.fullName || 'Operator'}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.72rem',
                  color: 'text.secondary',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.email || 'operator@owjify.com'}
              </Typography>
            </Box>
          )}

          {!compact && (
            <Tooltip title="Log Out" arrow>
              <IconButton size="small" onClick={handleLogout} sx={{ color: 'text.secondary' }}>
                <LogoutOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  )

  const currentWidth = desktopOpen ? drawerWidth : collapsedWidth

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />

      {/* Top App Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${currentWidth}px)` },
          ml: { md: `${currentWidth}px` },
          bgcolor: 'var(--admin-topbar-bg)',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), margin 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: 70, px: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Mobile menu trigger */}
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ display: { md: 'none' }, mr: 1 }}
            >
              <MenuIcon />
            </IconButton>

            {/* Desktop collapse toggle */}
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDesktopToggle}
              sx={{ display: { xs: 'none', md: 'inline-flex' }, mr: 1 }}
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1rem', sm: '1.15rem' },
                color: 'text.primary',
                letterSpacing: '-0.02em',
              }}
            >
              Operations Helpdesk
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ThemeToggleButton size="small" />

            <Tooltip title="Open Marketplace Portal" arrow>
              <IconButton
                component={Link}
                to="/"
                size="small"
                sx={{
                  color: 'text.secondary',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '10px',
                  p: 0.8,
                }}
              >
                <OpenInNewOutlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Tooltip title="Operator Profile" arrow>
              <IconButton
                component={Link}
                to="/operator/profile"
                sx={{ p: 0.4 }}
              >
                <Avatar
                  src={user?.avatarUrl}
                  alt={user?.fullName || 'Operator'}
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                  }}
                >
                  {user?.fullName?.charAt(0) || 'O'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Navigation Drawer Container */}
      <Box
        component="nav"
        sx={{
          width: { md: currentWidth },
          flexShrink: { md: 0 },
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Mobile Temporary Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              border: 0,
            },
          }}
        >
          {drawerContent(false)}
        </Drawer>

        {/* Desktop Permanent Drawer */}
        <Drawer
          variant="permanent"
          open={desktopOpen}
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: currentWidth,
              border: 0,
              overflowX: 'hidden',
              transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            },
          }}
        >
          {drawerContent(!desktopOpen)}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2.5, sm: 4 },
          width: { md: `calc(100% - ${currentWidth}px)` },
          mt: '70px',
          minHeight: 'calc(100vh - 70px)',
          bgcolor: 'background.default',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}

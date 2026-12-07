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
  Button,
} from '@mui/material'

import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'
import { ConvertToProfessionalModal } from '../../auth/components/ConvertToProfessionalModal'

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
  { label: 'Client Dashboard', path: '/dashboard', icon: <DashboardOutlinedIcon />, end: true },
  { label: 'My Bookings', path: '/dashboard/requests', icon: <AssignmentOutlinedIcon /> },
  { label: 'Messages & Chats', path: '/dashboard/chats', icon: <ChatOutlinedIcon /> },
  { label: 'Favorites & Saved', path: '/dashboard/favorites', icon: <FavoriteBorderOutlinedIcon /> },
  { label: 'Support Tickets', path: '/dashboard/support', icon: <SupportAgentOutlinedIcon /> },
  { label: 'Profile & Security', path: '/dashboard/profile', icon: <AccountCircleOutlinedIcon /> },
]

export function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [openConvertToPro, setOpenConvertToPro] = useState(false)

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
                color: '#38bdf8',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                mt: 0.3,
              }}
            >
              Client Portal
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

        {/* Upgrade to Pro banner */}
        {role === 'Customer' && !compact && (
          <Box sx={{ mt: 3, px: 1 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: '12px',
                bgcolor: 'rgba(168, 85, 247, 0.08)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                textAlign: 'center',
              }}
            >
              <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: 'primary.main', mb: 0.5 }}>
                Offer Services?
              </Typography>
              <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mb: 1.5, lineHeight: 1.4 }}>
                Become a verified specialist and receive client bookings.
              </Typography>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={() => setOpenConvertToPro(true)}
                startIcon={<WorkspacePremiumOutlinedIcon sx={{ fontSize: 16 }} />}
                sx={{
                  fontWeight: 750,
                  fontSize: '0.74rem',
                  borderRadius: '8px',
                  py: 0.6,
                  width: '100%',
                }}
              >
                Upgrade to Pro
              </Button>
            </Box>
          </Box>
        )}
      </List>

      <Divider sx={{ borderColor: 'divider' }} />

      {/* User profile footer with Visit Website & Logout */}
      <Box sx={{ p: compact ? 1.5 : 2 }}>
        {/* Quick action buttons row: Visit Website + Logout */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mb: 1.5,
          }}
        >
          <Tooltip title="Visit Website / Marketplace" placement="top" arrow>
            <ListItemButton
              component={Link}
              to="/"
              sx={{
                borderRadius: '8px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: theme => (theme.palette.mode === 'dark' ? '#0f172a' : '#ffffff'),
                color: 'text.secondary',
                py: 0.8,
                flex: 1,
                minWidth: 0,
                justifyContent: 'center',
                gap: 1,
                '&:hover': {
                  color: 'primary.main',
                  borderColor: 'primary.main',
                },
              }}
            >
              <OpenInNewOutlinedIcon sx={{ fontSize: 16 }} />
              {!compact && (
                <Typography sx={{ fontSize: '0.76rem', fontWeight: 700 }}>
                  Visit Marketplace
                </Typography>
              )}
            </ListItemButton>
          </Tooltip>

          <Tooltip title="Log Out" placement="top" arrow>
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                borderRadius: '8px',
                border: '1px solid',
                borderColor: 'divider',
                p: 0.8,
                color: '#fb7185',
                '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.1)', borderColor: '#fb7185' },
              }}
            >
              <LogoutOutlinedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>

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
            alt={user?.fullName || 'User'}
            sx={{
              width: 38,
              height: 38,
              bgcolor: 'primary.main',
              color: '#ffffff',
              fontSize: '0.9rem',
              fontWeight: 800,
            }}
          >
            {user?.fullName?.charAt(0) || 'U'}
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
                {user?.fullName || 'Client'}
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
                {user?.email}
              </Typography>
            </Box>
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
              Client Control Center
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ThemeToggleButton size="small" />

            {/* Visit Marketplace Button - Exactly like Admin! */}
            <Button
              component={Link}
              to="/"
              variant="outlined"
              size="small"
              startIcon={<OpenInNewOutlinedIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: '10px',
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 750,
                fontSize: '0.8rem',
                textTransform: 'none',
                px: 1.8,
                py: 0.7,
                '&:hover': {
                  borderColor: '#38bdf8',
                  bgcolor: 'rgba(56, 189, 248, 0.08)',
                  color: '#38bdf8',
                },
              }}
            >
              Visit Marketplace
            </Button>

            <Tooltip title="My Profile" arrow>
              <IconButton
                component={Link}
                to="/dashboard/profile"
                sx={{ p: 0.4 }}
              >
                <Avatar
                  src={user?.avatarUrl}
                  alt={user?.fullName || 'Client'}
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                  }}
                >
                  {user?.fullName?.charAt(0) || 'C'}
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

      {/* Upgrade to Pro Modal */}
      <ConvertToProfessionalModal
        open={openConvertToPro}
        onClose={() => setOpenConvertToPro(false)}
      />
    </Box>
  )
}

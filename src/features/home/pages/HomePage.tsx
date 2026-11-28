import { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Stack,
  Typography,
} from '@mui/material'

import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'

import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ChangePasswordModal } from '../../auth/components/ChangePasswordModal'
import { ConvertToProfessionalModal } from '../../auth/components/ConvertToProfessionalModal'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'

function OwjifyLogo() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OWJIFY logo"
      role="img"
    >
      <g transform="translate(0, 6)">
        <path d="M24 4L44 20L24 44L4 20L24 4Z" fill="url(#owjify-gradient)" />
        <path d="M24 10L36 20L24 36L12 20L24 10Z" fill="var(--bg-app)" />
        <path d="M24 16L29 20L24 28L19 20L24 16Z" fill="var(--accent-brand)" />
      </g>
      <defs>
        <linearGradient id="owjify-gradient" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent-brand)" />
          <stop offset="1" stopColor="var(--accent-brand-hover)" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function HomePage() {
  const { isAuthenticated, user, role, logout } = useAuth()
  const navigate = useNavigate()

  const [openChangePassword, setOpenChangePassword] = useState(false)
  const [openConvertToPro, setOpenConvertToPro] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <Box className="home-page-shell" sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary', py: { xs: 3, md: 5 }, transition: 'none' }}>
      <Container maxWidth="lg">
        {/* Navigation / Header */}
        <Box className="home-topbar" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 6, md: 9 }, pb: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <OwjifyLogo />
            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '0.1em', color: 'text.primary' }}>
              OWJIFY
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <ThemeToggleButton size="small" />

            {isAuthenticated ? (
              <>
                {role === 'Admin' && (
                  <Button
                    component={Link}
                    to="/admin"
                    variant="contained"
                    startIcon={<AdminPanelSettingsOutlinedIcon />}
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontWeight: 750,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
                    }}
                  >
                    Admin Control Center
                  </Button>
                )}

                <Button
                  onClick={handleLogout}
                  variant="outlined"
                  startIcon={<LogoutOutlinedIcon />}
                  sx={{
                    borderColor: 'divider',
                    color: '#F27F9A',
                    borderRadius: '10px',
                    '&:hover': { borderColor: '#F27F9A', bgcolor: 'rgba(251, 113, 133, 0.08)' },
                  }}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  startIcon={<LoginOutlinedIcon />}
                  sx={{
                    borderColor: 'divider',
                    color: 'text.primary',
                    borderRadius: '10px',
                    '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                  }}
                >
                  Sign In
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  startIcon={<PersonAddAltOutlinedIcon />}
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontWeight: 750,
                    borderRadius: '10px',
                    '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
                  }}
                >
                  Create Account
                </Button>
              </>
            )}
          </Stack>
        </Box>

        {/* Hero Section */}
        <Box className="home-hero" sx={{ textAlign: 'center', maxWidth: 820, mx: 'auto', mb: 9, px: 2 }}>
          <Chip
            icon={<VerifiedUserOutlinedIcon style={{ color: 'var(--accent-brand)', fontSize: 16 }} />}
            label="YOUR SKILLS. THEIR NEXT GREAT FIND."
            sx={{
              bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(155, 140, 255, 0.1)' : 'rgba(98, 87, 217, 0.1)'),
              color: 'primary.main',
              border: '1px solid',
              borderColor: theme => (theme.palette.mode === 'dark' ? 'rgba(155, 140, 255, 0.25)' : 'rgba(98, 87, 217, 0.25)'),
              fontWeight: 750,
              fontSize: '0.75rem',
              mb: 3,
            }}
          />

          <Typography variant="h2" sx={{ fontWeight: 850, letterSpacing: '-0.04em', lineHeight: 1.15, mb: 2, color: 'text.primary' }}>
            Find the right expert. <br />
            <span className="home-hero-accent" style={{ color: 'var(--accent-brand)' }}>Make great things happen.</span>
          </Typography>

          <Typography sx={{ color: 'text.secondary', fontSize: '1.1rem', maxWidth: 650, mx: 'auto', lineHeight: 1.7, mb: 4 }}>
            Discover talented professionals, explore the services they offer, and connect directly with the right person to get your work done with confidence.
          </Typography>

          {isAuthenticated ? (
            <Box sx={{ p: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '20px', maxWidth: 560, mx: 'auto', textAlign: 'left', boxShadow: 'var(--card-shadow)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{ width: 48, height: 48, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 800 }}
                  >
                    {user?.fullName?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: 750, fontSize: '1.05rem', color: 'text.primary' }}>
                      {user?.fullName}
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
                      {user?.email}
                    </Typography>
                  </Box>
                </Box>

                <Chip
                  label={role}
                  sx={{
                    bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(155, 140, 255, 0.12)' : 'rgba(98, 87, 217, 0.12)'),
                    color: 'primary.main',
                    border: '1px solid',
                    borderColor: theme => (theme.palette.mode === 'dark' ? 'rgba(155, 140, 255, 0.25)' : 'rgba(98, 87, 217, 0.25)'),
                    fontWeight: 750,
                  }}
                />
              </Box>

              <Stack direction="row" spacing={1.5} flexWrap="wrap">
                {role === 'Admin' && (
                  <Button
                    component={Link}
                    to="/admin"
                    variant="contained"
                    size="small"
                    startIcon={<AdminPanelSettingsOutlinedIcon />}
                    sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 750 }}
                  >
                    Admin Dashboard
                  </Button>
                )}

                {role === 'Customer' && (
                  <Button
                    onClick={() => setOpenConvertToPro(true)}
                    variant="outlined"
                    size="small"
                    startIcon={<WorkspacePremiumOutlinedIcon />}
                    sx={{ borderColor: 'primary.main', color: 'primary.main' }}
                  >
                    Upgrade to Professional
                  </Button>
                )}

                <Button
                  onClick={() => setOpenChangePassword(true)}
                  variant="outlined"
                  size="small"
                  startIcon={<LockResetOutlinedIcon />}
                  sx={{ borderColor: 'divider', color: 'text.secondary' }}
                >
                  Change Password
                </Button>
              </Stack>
            </Box>
          ) : (
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                component={Link}
                to="/register"
                variant="contained"
                sx={{
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  fontWeight: 750,
                  px: 4,
                  py: 1.5,
                  borderRadius: '12px',
                  '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
                }}
              >
                Join Marketplace
              </Button>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  px: 3.5,
                  py: 1.5,
                  borderRadius: '12px',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                Existing User Login
              </Button>
            </Stack>
          )}
        </Box>

        {/* Feature Highlights Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          <Box>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px', height: '100%', boxShadow: 'var(--card-shadow)' }}>
              <CardContent sx={{ p: 3.5 }}>
                <CheckCircleOutlineIcon sx={{ color: 'var(--accent-brand)', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Find trusted professionals
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Explore professional profiles, review their skills and experience, and find the specialist whose expertise matches what you need.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px', height: '100%', boxShadow: 'var(--card-shadow)' }}>
              <CardContent sx={{ p: 3.5 }}>
                <AdminPanelSettingsOutlinedIcon sx={{ color: '#55C7D9', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Showcase your expertise
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Create your professional presence, highlight your skills, describe your services, and make it easier for customers to discover your work.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px', height: '100%', boxShadow: 'var(--card-shadow)' }}>
              <CardContent sx={{ p: 3.5 }}>
                <WorkspacePremiumOutlinedIcon sx={{ color: '#E7B96B', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Connect with confidence
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Bring customers and skilled professionals together in one place, with clear profiles and a direct path to start a conversation.
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Container>

      {/* Change Password Dialog */}
      <ChangePasswordModal
        open={openChangePassword}
        onClose={() => setOpenChangePassword(false)}
      />

      {/* Convert to Professional Dialog */}
      <ConvertToProfessionalModal
        open={openConvertToPro}
        onClose={() => setOpenConvertToPro(false)}
      />
    </Box>
  )
}

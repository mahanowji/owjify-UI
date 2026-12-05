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
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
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
    <img
      src="/logo.png"
      alt="OWJIFY logo"
      width="44"
      height="44"
      style={{
        objectFit: 'contain',
        display: 'block',
      }}
    />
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
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary', py: 6, transition: 'background-color 0.2s ease, color 0.2s ease' }}>
      <Container maxWidth="lg">
        {/* Navigation / Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 8, pb: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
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
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    Admin Control Center
                  </Button>
                )}

                {role === 'Operator' && (
                  <Button
                    component={Link}
                    to="/operator"
                    variant="contained"
                    startIcon={<SupportAgentOutlinedIcon />}
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontWeight: 750,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    Operator Workspace
                  </Button>
                )}

                {role === 'Professional' && (
                  <Button
                    component={Link}
                    to="/pro"
                    variant="contained"
                    startIcon={<WorkspacePremiumOutlinedIcon />}
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontWeight: 750,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    Specialist Studio
                  </Button>
                )}

                {role === 'Customer' && (
                  <Button
                    component={Link}
                    to="/dashboard"
                    variant="contained"
                    startIcon={<DashboardOutlinedIcon />}
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontWeight: 750,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    Client Dashboard
                  </Button>
                )}

                <Button
                  onClick={handleLogout}
                  variant="outlined"
                  startIcon={<LogoutOutlinedIcon />}
                  sx={{
                    borderColor: 'divider',
                    color: '#fb7185',
                    borderRadius: '10px',
                    '&:hover': { borderColor: '#fb7185', bgcolor: 'rgba(251, 113, 133, 0.08)' },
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
                    '&:hover': { bgcolor: 'primary.dark' },
                  }}
                >
                  Create Account
                </Button>
              </>
            )}
          </Stack>
        </Box>

        {/* Hero Section */}
        <Box sx={{ textAlign: 'center', maxWidth: 720, mx: 'auto', mb: 8 }}>
          <Chip
            icon={<VerifiedUserOutlinedIcon style={{ color: 'var(--accent-cyan)', fontSize: 16 }} />}
            label="OWJIFY UNIFIED PLATFORM & ADMIN SUITE"
            sx={{
              bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(124, 58, 237, 0.08)'),
              color: 'primary.main',
              border: '1px solid',
              borderColor: theme => (theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(124, 58, 237, 0.2)'),
              fontWeight: 750,
              fontSize: '0.75rem',
              mb: 3,
            }}
          />

          <Typography variant="h2" sx={{ fontWeight: 850, letterSpacing: '-0.04em', lineHeight: 1.15, mb: 2, color: 'text.primary' }}>
            Next-Generation Marketplace <br />
            <span style={{ color: 'var(--accent-purple)' }}>for Verified Professionals.</span>
          </Typography>

          <Typography sx={{ color: 'text.secondary', fontSize: '1.1rem', maxWidth: 650, mx: 'auto', lineHeight: 1.7, mb: 4 }}>
            Seamlessly connect clients with top-tier specialists, negotiate bespoke service offerings, and manage marketplace governance with administrative precision.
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
                  label={role || 'Customer'}
                  sx={{
                    bgcolor: 'rgba(56, 189, 248, 0.12)',
                    color: '#38bdf8',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    fontWeight: 800,
                    fontSize: '0.78rem',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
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

                {role === 'Operator' && (
                  <Button
                    component={Link}
                    to="/operator"
                    variant="contained"
                    size="small"
                    startIcon={<SupportAgentOutlinedIcon />}
                    sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 750 }}
                  >
                    Operator Helpdesk
                  </Button>
                )}

                {role === 'Professional' && (
                  <Button
                    component={Link}
                    to="/pro"
                    variant="contained"
                    size="small"
                    startIcon={<WorkspacePremiumOutlinedIcon />}
                    sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 750 }}
                  >
                    Specialist Studio
                  </Button>
                )}

                {role === 'Customer' && (
                  <Button
                    component={Link}
                    to="/dashboard"
                    variant="contained"
                    size="small"
                    startIcon={<DashboardOutlinedIcon />}
                    sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 750 }}
                  >
                    Client Dashboard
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
                  '&:hover': { bgcolor: 'primary.dark' },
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
                <CheckCircleOutlineIcon sx={{ color: 'primary.main', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Full Identity Suite
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  JWT Bearer authentication, silent automatic refresh token rotation, email confirmation, secure password reset, and session termination.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px', height: '100%', boxShadow: 'var(--card-shadow)' }}>
              <CardContent sx={{ p: 3.5 }}>
                <AdminPanelSettingsOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Administrator Control Center
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Role management, account freeze/activate toggles, verification document reviews, category & skill taxonomy management, and full audit logs.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px', height: '100%', boxShadow: 'var(--card-shadow)' }}>
              <CardContent sx={{ p: 3.5 }}>
                <WorkspacePremiumOutlinedIcon sx={{ color: '#facc15', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom color="text.primary">
                  Role Conversion Engine
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Customers can transition to verified service professionals with custom headlines, experience records, hourly pricing, and skill specializations.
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

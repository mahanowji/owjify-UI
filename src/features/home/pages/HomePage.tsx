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
    <Box sx={{ minHeight: '100vh', bgcolor: '#090b09', color: '#f2f5ef', py: 6 }}>
      <Container maxWidth="lg">
        {/* Navigation / Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 8, pb: 3, borderBottom: '1px solid #1f271e' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <OwjifyLogo />
            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '0.1em', color: '#f2f5ef' }}>
              OWJIFY
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            {isAuthenticated ? (
              <>
                {role === 'Admin' && (
                  <Button
                    component={Link}
                    to="/admin"
                    variant="contained"
                    startIcon={<AdminPanelSettingsOutlinedIcon />}
                    sx={{
                      bgcolor: '#a3e635',
                      color: '#10140c',
                      fontWeight: 750,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: '#b8f45a' },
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
                    borderColor: '#29312a',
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
                    borderColor: '#29312a',
                    color: '#f2f5ef',
                    borderRadius: '10px',
                    '&:hover': { borderColor: '#a3e635', color: '#a3e635' },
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
                    bgcolor: '#a3e635',
                    color: '#10140c',
                    fontWeight: 750,
                    borderRadius: '10px',
                    '&:hover': { bgcolor: '#b8f45a' },
                  }}
                >
                  Create Account
                </Button>
              </>
            )}
          </Stack>
        </Box>

        {/* Hero Section */}
        <Box sx={{ textAlign: 'center', maxW: 720, mx: 'auto', mb: 8 }}>
          <Chip
            icon={<VerifiedUserOutlinedIcon style={{ color: '#a3e635', fontSize: 16 }} />}
            label="OWJIFY UNIFIED PLATFORM & ADMIN SUITE"
            sx={{
              bgcolor: 'rgba(163, 230, 53, 0.1)',
              color: '#a3e635',
              border: '1px solid rgba(163, 230, 53, 0.25)',
              fontWeight: 750,
              fontSize: '0.75rem',
              mb: 3,
            }}
          />

          <Typography variant="h2" sx={{ fontWeight: 850, letterSpacing: '-0.04em', lineHeight: 1.15, mb: 2 }}>
            Next-Generation Marketplace <br />
            <span style={{ color: '#a3e635' }}>for Verified Professionals.</span>
          </Typography>

          <Typography sx={{ color: '#899287', fontSize: '1.1rem', maxWidth: 650, mx: 'auto', lineHeight: 1.7, mb: 4 }}>
            Seamlessly connect clients with top-tier specialists, negotiate bespoke service offerings, and manage marketplace governance with administrative precision.
          </Typography>

          {isAuthenticated ? (
            <Box sx={{ p: 3, bgcolor: '#111511', border: '1px solid #1f271e', borderRadius: '20px', maxWidth: 560, mx: 'auto', textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{ width: 48, height: 48, bgcolor: '#a3e635', color: '#10140c', fontWeight: 800 }}
                  >
                    {user?.fullName?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: 750, fontSize: '1.05rem', color: '#f2f5ef' }}>
                      {user?.fullName}
                    </Typography>
                    <Typography sx={{ color: '#747f72', fontSize: '0.84rem' }}>
                      {user?.email}
                    </Typography>
                  </Box>
                </Box>

                <Chip
                  label={role}
                  sx={{
                    bgcolor: 'rgba(163, 230, 53, 0.12)',
                    color: '#a3e635',
                    border: '1px solid rgba(163, 230, 53, 0.25)',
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
                    sx={{ bgcolor: '#a3e635', color: '#10140c', fontWeight: 750 }}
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
                    sx={{ borderColor: '#a3e635', color: '#a3e635' }}
                  >
                    Upgrade to Professional
                  </Button>
                )}

                <Button
                  onClick={() => setOpenChangePassword(true)}
                  variant="outlined"
                  size="small"
                  startIcon={<LockResetOutlinedIcon />}
                  sx={{ borderColor: '#29312a', color: '#899287' }}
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
                  bgcolor: '#a3e635',
                  color: '#10140c',
                  fontWeight: 750,
                  px: 4,
                  py: 1.5,
                  borderRadius: '12px',
                  '&:hover': { bgcolor: '#b8f45a' },
                }}
              >
                Join Marketplace
              </Button>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                sx={{
                  borderColor: '#29312a',
                  color: '#f2f5ef',
                  px: 3.5,
                  py: 1.5,
                  borderRadius: '12px',
                  '&:hover': { borderColor: '#a3e635', color: '#a3e635' },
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
            <Card sx={{ bgcolor: '#111511', border: '1px solid #1f271e', borderRadius: '16px', height: '100%' }}>
              <CardContent sx={{ p: 3.5 }}>
                <CheckCircleOutlineIcon sx={{ color: '#a3e635', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom>
                  Full Identity Suite
                </Typography>
                <Typography sx={{ color: '#899287', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  JWT Bearer authentication, silent automatic refresh token rotation, email confirmation, secure password reset, and session termination.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: '#111511', border: '1px solid #1f271e', borderRadius: '16px', height: '100%' }}>
              <CardContent sx={{ p: 3.5 }}>
                <AdminPanelSettingsOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom>
                  Administrator Control Center
                </Typography>
                <Typography sx={{ color: '#899287', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Role management, account freeze/activate toggles, verification document reviews, category & skill taxonomy management, and full audit logs.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Card sx={{ bgcolor: '#111511', border: '1px solid #1f271e', borderRadius: '16px', height: '100%' }}>
              <CardContent sx={{ p: 3.5 }}>
                <WorkspacePremiumOutlinedIcon sx={{ color: '#facc15', fontSize: 32, mb: 1.5 }} />
                <Typography variant="h6" fontWeight={750} gutterBottom>
                  Role Conversion Engine
                </Typography>
                <Typography sx={{ color: '#899287', fontSize: '0.9rem', lineHeight: 1.6 }}>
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

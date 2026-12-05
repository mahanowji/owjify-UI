import { Box, Button, CircularProgress, Typography } from '@mui/material'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'

export function ProfessionalRoute() {
  const { isAuthenticated, role, isLoading } = useAuth()

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'background.default',
        }}
      >
        <CircularProgress color="primary" />
      </Box>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Allow Professional or Admin to access professional workspace
  if (role !== 'Professional' && role !== 'Admin') {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          color: 'text.primary',
          p: 3,
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '24px',
            bgcolor: 'rgba(168, 85, 247, 0.1)',
            display: 'grid',
            placeItems: 'center',
            color: 'primary.main',
            mb: 3,
          }}
        >
          <WorkspacePremiumOutlinedIcon sx={{ fontSize: 44 }} />
        </Box>

        <Typography variant="h4" fontWeight={850} gutterBottom>
          Specialist Access Required
        </Typography>

        <Typography sx={{ color: 'text.secondary', maxWidth: 480, mb: 4, lineHeight: 1.7 }}>
          This workspace is exclusively available for verified professionals and service providers. Please upgrade your account to access the professional workspace.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            component={Link}
            to="/dashboard"
            variant="outlined"
            sx={{
              fontWeight: 750,
              px: 3,
              py: 1.2,
              borderRadius: '10px',
            }}
          >
            My Client Dashboard
          </Button>

          <Button
            component={Link}
            to="/"
            variant="contained"
            color="primary"
            sx={{
              fontWeight: 750,
              px: 3,
              py: 1.2,
              borderRadius: '10px',
            }}
          >
            Return to Marketplace
          </Button>
        </Box>
      </Box>
    )
  }

  return <Outlet />
}

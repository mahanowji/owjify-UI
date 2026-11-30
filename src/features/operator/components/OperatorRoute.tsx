import { Box, Button, CircularProgress, Typography } from '@mui/material'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'

export function OperatorRoute() {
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

  // Operators and Admins can access the Operator workspace
  if (role !== 'Operator' && role !== 'Admin') {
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
            bgcolor: 'rgba(251, 113, 133, 0.1)',
            display: 'grid',
            placeItems: 'center',
            color: '#fb7185',
            mb: 3,
          }}
        >
          <ShieldOutlinedIcon sx={{ fontSize: 44 }} />
        </Box>

        <Typography variant="h4" fontWeight={800} gutterBottom>
          Access Denied
        </Typography>

        <Typography sx={{ color: 'text.secondary', maxWidth: 480, mb: 4, lineHeight: 1.7 }}>
          This operations workspace requires Support Operator or Administrator authorization. Your current account role does not have operational permissions.
        </Typography>

        <Link to="/">
          <Button
            variant="contained"
            color="primary"
            sx={{
              fontWeight: 750,
              px: 4,
              py: 1.5,
              borderRadius: '10px',
            }}
          >
            Return to Marketplace
          </Button>
        </Link>
      </Box>
    )
  }

  return <Outlet />
}

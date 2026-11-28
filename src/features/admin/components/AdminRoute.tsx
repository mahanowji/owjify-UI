import { Box, Button, CircularProgress, Typography } from '@mui/material'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'

export function AdminRoute() {
  const { isAuthenticated, role, isLoading } = useAuth()

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'var(--bg-app)',
        }}
      >
        <CircularProgress sx={{ color: 'var(--accent-brand)' }} />
      </Box>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (role !== 'Admin') {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'var(--bg-app)',
          color: 'var(--text-primary)',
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
            color: '#F27F9A',
            mb: 3,
          }}
        >
          <ShieldOutlinedIcon sx={{ fontSize: 44 }} />
        </Box>

        <Typography variant="h4" fontWeight={800} gutterBottom>
          Access Denied
        </Typography>

        <Typography sx={{ color: 'var(--text-secondary)', maxWidth: 480, mb: 4, lineHeight: 1.7 }}>
          This administrative control center requires elevated administrator credentials. Your current account role does not possess the necessary administrative permissions.
        </Typography>

        <Link to="/">
          <Button
            variant="contained"
            sx={{
              bgcolor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 750,
              px: 4,
              py: 1.5,
              borderRadius: '10px',
              '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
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

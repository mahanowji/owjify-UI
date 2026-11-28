import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from '@mui/material'

import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined'
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'

import { Link } from 'react-router-dom'
import { useAdminDashboard } from '../hooks/useAdmin'

export function AdminDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useAdminDashboard()

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress sx={{ color: '#a3e635' }} />
      </Box>
    )
  }

  if (isError || !stats) {
    return (
      <Box sx={{ p: 4, bgcolor: '#111511', borderRadius: '16px', border: '1px solid #29312a', textAlign: 'center' }}>
        <Typography color="error" variant="h6" gutterBottom>
          Unable to load dashboard metrics
        </Typography>
        <Button onClick={() => refetch()} variant="outlined" sx={{ color: '#a3e635', borderColor: '#a3e635' }}>
          Retry
        </Button>
      </Box>
    )
  }

  const metricCards = [
    {
      title: 'Total Accounts',
      value: stats.totalUsers ?? 0,
      sub: `${stats.activeUsers ?? 0} active accounts`,
      icon: <PeopleAltOutlinedIcon />,
      color: '#a3e635',
    },
    {
      title: 'Professionals',
      value: stats.totalProfessionals ?? 0,
      sub: `${stats.totalCustomers ?? 0} customers`,
      icon: <EngineeringOutlinedIcon />,
      color: '#38bdf8',
    },
    {
      title: 'Service Advertisements',
      value: stats.totalAdvertisements ?? 0,
      sub: `${stats.publishedAdvertisements ?? 0} published listings`,
      icon: <WorkOutlineOutlinedIcon />,
      color: '#facc15',
    },
    {
      title: 'Service Requests',
      value: stats.totalServiceRequests ?? 0,
      sub: `${stats.completedRequests ?? 0} completed successfully`,
      icon: <AssignmentTurnedInOutlinedIcon />,
      color: '#c084fc',
    },
    {
      title: 'Pending Verifications',
      value: stats.pendingVerificationRequests ?? 0,
      sub: 'Awaiting credential review',
      icon: <VerifiedUserOutlinedIcon />,
      color: '#fb7185',
      actionUrl: '/admin/verifications',
    },
    {
      title: 'Support Tickets',
      value: stats.openSupportTickets ?? 0,
      sub: 'Open / active helpdesk tickets',
      icon: <SupportAgentOutlinedIcon />,
      color: '#fb923c',
    },
  ]

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ color: '#f2f5ef', letterSpacing: '-0.03em' }}>
            Platform Overview
          </Typography>
          <Typography sx={{ color: '#899287', fontSize: '0.92rem', mt: 0.5 }}>
            Real-time analytics and management controls for the OWJIFY marketplace.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            component={Link}
            to="/admin/users"
            variant="contained"
            sx={{
              bgcolor: '#a3e635',
              color: '#10140c',
              fontWeight: 750,
              borderRadius: '10px',
              px: 2.5,
              '&:hover': { bgcolor: '#b8f45a' },
            }}
          >
            Manage Users
          </Button>
          <Button
            component={Link}
            to="/admin/verifications"
            variant="outlined"
            sx={{
              borderColor: '#29312a',
              color: '#f2f5ef',
              borderRadius: '10px',
              fontWeight: 600,
              '&:hover': { borderColor: '#a3e635', color: '#a3e635' },
            }}
          >
            Verifications
          </Button>
        </Box>
      </Box>

      {/* Metrics Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 2.5,
        }}
      >
        {metricCards.map((card, i) => (
          <Box key={i}>
            <Card
              sx={{
                bgcolor: '#111511',
                border: '1px solid #1f271e',
                borderRadius: '16px',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: 'rgba(163, 230, 53, 0.3)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#899287' }}>
                    {card.title}
                  </Typography>
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: '12px',
                      bgcolor: `${card.color}15`,
                      color: card.color,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {card.icon}
                  </Box>
                </Box>

                <Typography variant="h3" fontWeight={850} sx={{ color: '#f2f5ef', mb: 1, letterSpacing: '-0.04em' }}>
                  {card.value}
                </Typography>

                <Typography sx={{ fontSize: '0.8rem', color: '#747f72', display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <TrendingUpOutlinedIcon sx={{ fontSize: 16, color: '#a3e635' }} />
                  {card.sub}
                </Typography>

                {card.actionUrl && (
                  <Button
                    component={Link}
                    to={card.actionUrl}
                    size="small"
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    sx={{ mt: 2, p: 0, color: card.color, textTransform: 'none', fontWeight: 700 }}
                  >
                    Review Now
                  </Button>
                )}
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>

      {/* Quick Status Bar */}
      <Box sx={{ mt: 4, p: 3, bgcolor: '#111511', borderRadius: '16px', border: '1px solid #1f271e', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontWeight: 750, color: '#f2f5ef', fontSize: '1rem' }}>
            Registrations this month: <span style={{ color: '#a3e635' }}>+{stats.newRegistrationsThisMonth ?? 0}</span>
          </Typography>
          <Typography sx={{ color: '#899287', fontSize: '0.82rem', mt: 0.3 }}>
            Pending user moderation reports: {stats.pendingReports ?? 0} | Operators assigned: {stats.totalOperators ?? 0}
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/admin/audit-logs"
          variant="outlined"
          size="small"
          sx={{ borderColor: '#29312a', color: '#929b90', '&:hover': { color: '#a3e635', borderColor: '#a3e635' } }}
        >
          View System Audit Logs
        </Button>
      </Box>
    </Box>
  )
}

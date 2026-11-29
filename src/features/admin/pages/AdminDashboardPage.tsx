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
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'

import { Link } from 'react-router-dom'
import { useAdminDashboard } from '../hooks/useAdmin'

export function AdminDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useAdminDashboard()

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  if (isError || !stats) {
    return (
      <Box sx={{ p: 4, bgcolor: 'background.paper', borderRadius: '16px', border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
        <Typography color="error" variant="h6" gutterBottom>
          Unable to load dashboard metrics
        </Typography>
        <Button onClick={() => refetch()} variant="outlined" color="primary">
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
      color: '#a855f7',
      actionUrl: '/admin/users',
    },
    {
      title: 'Professionals',
      value: stats.totalProfessionals ?? 0,
      sub: `${stats.totalCustomers ?? 0} customers`,
      icon: <EngineeringOutlinedIcon />,
      color: '#38bdf8',
      actionUrl: '/admin/users',
    },
    {
      title: 'Pending Reports',
      value: stats.pendingReports ?? 0,
      sub: 'User & content violation reports',
      icon: <ReportProblemOutlinedIcon />,
      color: '#fb923c',
      actionUrl: '/admin/reports',
    },
    {
      title: 'Support Tickets',
      value: stats.openSupportTickets ?? 0,
      sub: 'Open / active helpdesk tickets',
      icon: <SupportAgentOutlinedIcon />,
      color: '#38bdf8',
      actionUrl: '/admin/support',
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
      title: 'Service Requests',
      value: stats.totalServiceRequests ?? 0,
      sub: `${stats.completedRequests ?? 0} completed successfully`,
      icon: <AssignmentTurnedInOutlinedIcon />,
      color: '#c084fc',
    },
  ]

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            Platform Overview
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
            Real-time analytics and management controls for the OWJIFY marketplace.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/admin/reports"
            variant="outlined"
            startIcon={<ReportProblemOutlinedIcon />}
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: '10px',
              fontWeight: 650,
              '&:hover': { borderColor: '#fb923c', color: '#fb923c' },
            }}
          >
            Reports ({stats.pendingReports ?? 0})
          </Button>

          <Button
            component={Link}
            to="/admin/support"
            variant="outlined"
            startIcon={<SupportAgentOutlinedIcon />}
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: '10px',
              fontWeight: 650,
              '&:hover': { borderColor: '#38bdf8', color: '#38bdf8' },
            }}
          >
            Support Tickets
          </Button>

          <Button
            component={Link}
            to="/admin/profile"
            variant="outlined"
            startIcon={<PersonOutlineIcon />}
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: '10px',
              fontWeight: 650,
              '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
            }}
          >
            Admin Profile
          </Button>

          <Button
            component={Link}
            to="/admin/users"
            variant="contained"
            color="primary"
            sx={{
              fontWeight: 750,
              borderRadius: '10px',
              px: 2.5,
            }}
          >
            Manage Users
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
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '16px',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: `linear-gradient(90deg, ${card.color}, transparent)`,
                },
                '&:hover': {
                  borderColor: 'primary.main',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 10px 28px -4px rgba(0, 0, 0, 0.25)',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: 'text.secondary' }}>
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

                <Typography variant="h3" fontWeight={850} sx={{ color: 'text.primary', mb: 1, letterSpacing: '-0.04em' }}>
                  {card.value}
                </Typography>

                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <TrendingUpOutlinedIcon sx={{ fontSize: 16, color: 'primary.main' }} />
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
      <Box sx={{ mt: 4, p: 3, bgcolor: 'background.paper', borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'var(--card-shadow)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontWeight: 750, color: 'text.primary', fontSize: '1rem' }}>
            Registrations this month: <span style={{ color: 'var(--accent-purple)' }}>+{stats.newRegistrationsThisMonth ?? 0}</span>
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', mt: 0.3 }}>
            Pending user moderation reports: {stats.pendingReports ?? 0} | Operators assigned: {stats.totalOperators ?? 0}
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/admin/audit-logs"
          variant="outlined"
          size="small"
          sx={{ borderColor: 'divider', color: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
        >
          View System Audit Logs
        </Button>
      </Box>
    </Box>
  )
}

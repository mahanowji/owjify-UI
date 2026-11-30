import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from '@mui/material'

import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'

import { Link } from 'react-router-dom'
import { useOperatorDashboard } from '../hooks/useOperator'
import { useAuth } from '../../auth/context/AuthContext'

export function OperatorDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useOperatorDashboard()
  const { user } = useAuth()

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  if (isError || !stats) {
    return (
      <Box
        sx={{
          p: 4,
          bgcolor: 'background.paper',
          borderRadius: '16px',
          border: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography color="error" variant="h6" gutterBottom>
          Unable to load operations metrics
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 2 }}>
          Failed to fetch operator dashboard data. Please verify backend connection.
        </Typography>
        <Button onClick={() => refetch()} variant="outlined" color="primary">
          Retry
        </Button>
      </Box>
    )
  }

  const metricCards = [
    {
      title: 'Assigned Tickets',
      value: stats.assignedTicketsCount ?? 0,
      sub: 'Tickets assigned to operations staff',
      icon: <AssignmentIndOutlinedIcon />,
      color: '#a855f7',
      actionUrl: '/operator/support',
    },
    {
      title: 'Open Helpdesk Queue',
      value: stats.openTicketsCount ?? 0,
      sub: 'Awaiting customer response or triage',
      icon: <SupportAgentOutlinedIcon />,
      color: '#38bdf8',
      actionUrl: '/operator/support',
    },
    {
      title: 'Pending Reports',
      value: stats.pendingReportsCount ?? 0,
      sub: 'User & listing violation reports',
      icon: <ReportProblemOutlinedIcon />,
      color: '#fb923c',
      actionUrl: '/operator/reports',
    },
    {
      title: 'Resolved Tickets',
      value: stats.resolvedTicketsCount ?? 0,
      sub: 'Successfully resolved customer cases',
      icon: <CheckCircleOutlineIcon />,
      color: '#34d399',
      actionUrl: '/operator/support',
    },
    {
      title: 'Moderated Reports',
      value: stats.totalModeratedReportsCount ?? 0,
      sub: 'Completed moderation reviews',
      icon: <FactCheckOutlinedIcon />,
      color: '#a855f7',
      actionUrl: '/operator/reports',
    },
  ]

  return (
    <Box>
      {/* Welcome Banner */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          fontWeight={800}
          sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
        >
          Welcome Back, {user?.fullName || 'Operator'}
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Operations & Helpdesk Queue Overview • Real-time ticket triage and moderation activities.
        </Typography>
      </Box>

      {/* Primary KPI Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(5, 1fr)',
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        {metricCards.map(card => (
          <Card
            key={card.title}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'var(--card-shadow)',
              transition: 'transform 0.2s ease, border-color 0.2s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: card.color,
              },
            }}
          >
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  mb: 1.5,
                }}
              >
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                  {card.title}
                </Typography>

                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    bgcolor: `${card.color}15`,
                    color: card.color,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {card.icon}
                </Box>
              </Box>

              <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
                {card.value.toLocaleString()}
              </Typography>

              <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', mb: 1.5 }}>
                {card.sub}
              </Typography>

              <Link to={card.actionUrl} style={{ textDecoration: 'none' }}>
                <Button
                  size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                  sx={{
                    p: 0,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.76rem',
                    color: card.color,
                    '&:hover': { bgcolor: 'transparent', opacity: 0.8 },
                  }}
                >
                  Manage queue
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Operational Workflows Hub */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Helpdesk Workflow */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <SupportAgentOutlinedIcon sx={{ color: '#38bdf8', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Customer Support Queue
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Active support requests, client responses, and status resolution.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Handle active tickets, review client attachments, reply directly to conversations, or assign unassigned inquiries to yourself or colleagues.
          </Typography>

          <Link to="/operator/support" style={{ textDecoration: 'none' }}>
            <Button
              variant="contained"
              color="primary"
              endIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 750, borderRadius: '10px', px: 3 }}
            >
              Open Support Queue
            </Button>
          </Link>
        </Card>

        {/* Moderation Workflow */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <ReportProblemOutlinedIcon sx={{ color: '#fb923c', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Content & User Moderation
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Investigate submitted flags, policy violations, and suspicious activity.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Review user reports across advertisements, messages, and professional accounts. Dismiss invalid reports or resolve actionable flags to protect platform integrity.
          </Typography>

          <Link to="/operator/reports" style={{ textDecoration: 'none' }}>
            <Button
              variant="outlined"
              sx={{
                fontWeight: 750,
                borderRadius: '10px',
                px: 3,
                borderColor: '#fb923c',
                color: '#fb923c',
                '&:hover': {
                  borderColor: '#fb923c',
                  bgcolor: 'rgba(251, 146, 60, 0.08)',
                },
              }}
              endIcon={<ArrowForwardIcon />}
            >
              Open Moderation Queue
            </Button>
          </Link>
        </Card>
      </Box>
    </Box>
  )
}

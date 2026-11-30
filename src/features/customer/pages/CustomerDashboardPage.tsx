import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material'

import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'

import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { useCustomerTickets } from '../hooks/useCustomer'
import type { SupportTicketDto } from '../types/customer.types'

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const { data: ticketsData, isLoading } = useCustomerTickets({ pageSize: 5 })

  const ticketItems = ticketsData?.items || []
  const totalTickets = ticketsData?.totalCount ?? ticketItems.length
  const openTickets = ticketItems.filter((t: SupportTicketDto) => t.status === 'Open' || t.status === 1 || t.status === 'InProgress' || t.status === 2).length

  return (
    <Box>
      {/* Welcome Hero Banner */}
      <Box
        sx={{
          mb: 4,
          p: { xs: 3, md: 4 },
          borderRadius: '20px',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 'var(--card-shadow)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 3,
        }}
      >
        <Box sx={{ maxWidth: 600 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Typography
              variant="h4"
              fontWeight={850}
              sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
            >
              Welcome back, {user?.fullName || 'Client'}
            </Typography>

            <Chip
              icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important', color: '#38bdf8' }} />}
              label="Verified Client"
              size="small"
              sx={{
                bgcolor: 'rgba(56, 189, 248, 0.12)',
                color: '#38bdf8',
                fontWeight: 700,
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}
            />
          </Box>

          <Typography sx={{ color: 'text.secondary', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Manage your service inquiries, track support requests, or browse verified specialists on the OWJIFY marketplace.
          </Typography>
        </Box>

        {/* Visit Marketplace Action Button - Exactly like Admin! */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/"
            variant="contained"
            color="primary"
            endIcon={<OpenInNewOutlinedIcon />}
            sx={{
              fontWeight: 800,
              borderRadius: '12px',
              px: 3,
              py: 1.2,
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
            }}
          >
            Visit Marketplace
          </Button>

          <Button
            component={Link}
            to="/dashboard/support"
            variant="outlined"
            startIcon={<SupportAgentOutlinedIcon />}
            sx={{
              fontWeight: 750,
              borderRadius: '12px',
              px: 2.5,
              py: 1.2,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: '#38bdf8',
                color: '#38bdf8',
              },
            }}
          >
            Support Tickets
          </Button>
        </Box>
      </Box>

      {/* KPI Overview Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Total Tickets
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(168, 85, 247, 0.12)',
                  color: 'primary.main',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <SupportAgentOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isLoading ? <CircularProgress size={24} /> : totalTickets}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Inquiries and support requests
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Open Inquiries
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(56, 189, 248, 0.12)',
                  color: '#38bdf8',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <SupportAgentOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isLoading ? <CircularProgress size={24} /> : openTickets}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Awaiting response from support
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Account Security
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(52, 211, 153, 0.12)',
                  color: '#34d399',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <VerifiedUserOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h5" fontWeight={850} sx={{ color: '#34d399', mb: 0.5, mt: 0.5 }}>
              Active
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Standard 2FA & Password protected
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Marketplace Access
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(251, 146, 60, 0.12)',
                  color: '#fb923c',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <StorefrontOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5, mt: 0.5 }}>
              Full Access
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Direct messaging & service booking
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Main Action Hub */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Marketplace Explorer Hub */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3.5,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <StorefrontOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Browse OWJIFY Marketplace
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Discover certified freelancers and verified specialists.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
            Browse curated listings, contact top-rated professionals across development, design, and business consulting, and submit service requests.
          </Typography>

          <Button
            component={Link}
            to="/"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 750, borderRadius: '10px', px: 3 }}
          >
            Go to Marketplace
          </Button>
        </Card>

        {/* Profile & Security Hub */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3.5,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <AccountCircleOutlinedIcon sx={{ color: 'primary.main', fontSize: 32 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Profile & Security
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Update your contact details and security credentials.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
            Keep your contact details up to date, upload a customized avatar image, and update your account password whenever needed.
          </Typography>

          <Button
            component={Link}
            to="/dashboard/profile"
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            sx={{
              fontWeight: 750,
              borderRadius: '10px',
              px: 3,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                color: 'primary.main',
              },
            }}
          >
            Manage Profile
          </Button>
        </Card>
      </Box>
    </Box>
  )
}

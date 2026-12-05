import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material'

import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import StarOutlineIcon from '@mui/icons-material/StarOutline'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import AddIcon from '@mui/icons-material/Add'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'

import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { useProfessionalDashboard } from '../hooks/useProfessional'

export function ProfessionalDashboardPage() {
  const { user } = useAuth()
  const { data: stats, isLoading } = useProfessionalDashboard()

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  const verifStatus = stats?.verificationStatus
  const isVerified = verifStatus === 'Approved' || verifStatus === 2
  const isPendingVerif = verifStatus === 'Pending' || verifStatus === 1
  const isRejectedVerif = verifStatus === 'Rejected' || verifStatus === 3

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
        <Box sx={{ maxWidth: 620 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1, flexWrap: 'wrap' }}>
            <Typography
              variant="h4"
              fontWeight={850}
              sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
            >
              Welcome back, {stats?.fullName || user?.fullName || 'Specialist'}
            </Typography>

            {isVerified && (
              <Chip
                icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important', color: '#34d399' }} />}
                label="Verified Specialist"
                size="small"
                sx={{
                  bgcolor: 'rgba(52, 211, 153, 0.12)',
                  color: '#34d399',
                  fontWeight: 750,
                  border: '1px solid rgba(52, 211, 153, 0.3)',
                }}
              />
            )}

            {isPendingVerif && (
              <Chip
                icon={<HourglassEmptyOutlinedIcon sx={{ fontSize: '14px !important', color: '#fb923c' }} />}
                label="Verification Under Review"
                size="small"
                sx={{
                  bgcolor: 'rgba(251, 146, 60, 0.12)',
                  color: '#fb923c',
                  fontWeight: 750,
                  border: '1px solid rgba(251, 146, 60, 0.3)',
                }}
              />
            )}

            {!isVerified && !isPendingVerif && (
              <Chip
                icon={<ErrorOutlineIcon sx={{ fontSize: '14px !important', color: isRejectedVerif ? '#fb7185' : '#38bdf8' }} />}
                label={isRejectedVerif ? 'Verification Rejected' : 'Unverified Profile'}
                size="small"
                sx={{
                  bgcolor: isRejectedVerif ? 'rgba(251, 113, 133, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                  color: isRejectedVerif ? '#fb7185' : '#38bdf8',
                  fontWeight: 750,
                  border: `1px solid ${isRejectedVerif ? 'rgba(251, 113, 133, 0.3)' : 'rgba(56, 189, 248, 0.3)'}`,
                }}
              />
            )}
          </Box>

          <Typography sx={{ color: 'text.secondary', fontSize: '0.94rem', lineHeight: 1.6 }}>
            {stats?.professionalHeadline || 'Manage your active service listings, track verification status, and respond to incoming client requests.'}
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/"
            variant="outlined"
            startIcon={<OpenInNewOutlinedIcon sx={{ fontSize: 16 }} />}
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
            Marketplace
          </Button>

          <Button
            component={Link}
            to="/pro/advertisements"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            sx={{
              fontWeight: 800,
              borderRadius: '12px',
              px: 3,
              py: 1.2,
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
            }}
          >
            Post Advertisement
          </Button>
        </Box>
      </Box>

      {/* Verification Notice Banner if not approved */}
      {!isVerified && (
        <Card
          sx={{
            mb: 4,
            p: 3,
            borderRadius: '16px',
            bgcolor: isRejectedVerif ? 'rgba(251, 113, 133, 0.08)' : isPendingVerif ? 'rgba(251, 146, 60, 0.08)' : 'rgba(56, 189, 248, 0.08)',
            border: '1px solid',
            borderColor: isRejectedVerif ? 'rgba(251, 113, 133, 0.3)' : isPendingVerif ? 'rgba(251, 146, 60, 0.3)' : 'rgba(56, 189, 248, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <VerifiedUserOutlinedIcon
              sx={{
                fontSize: 32,
                color: isRejectedVerif ? '#fb7185' : isPendingVerif ? '#fb923c' : '#38bdf8',
              }}
            />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', fontSize: '1rem' }}>
                {isPendingVerif
                  ? 'Identity Verification In Progress'
                  : isRejectedVerif
                    ? 'Identity Verification Requires Attention'
                    : 'Get Your Profile Verified'}
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
                {isPendingVerif
                  ? 'Our operations staff is reviewing your submitted documents. You will receive the Verified Specialist badge once approved.'
                  : isRejectedVerif
                    ? 'Your previous submission was not approved. Please upload updated credentials to verify your services.'
                    : 'Verified specialists receive up to 4x more customer bookings and display the trusted badge across all marketplace listings.'}
              </Typography>
            </Box>
          </Box>

          <Button
            component={Link}
            to="/pro/verification"
            variant="contained"
            size="small"
            endIcon={<ArrowForwardIcon />}
            sx={{
              fontWeight: 750,
              borderRadius: '8px',
              px: 2.5,
              bgcolor: isRejectedVerif ? '#fb7185' : isPendingVerif ? '#fb923c' : 'primary.main',
              color: '#ffffff',
            }}
          >
            {isPendingVerif ? 'View Status' : 'Submit Documents'}
          </Button>
        </Card>
      )}

      {/* KPI Cards Grid */}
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
                Live Advertisements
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
                <CampaignOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {stats?.publishedAdvertisements ?? 0}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Published and active on marketplace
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
                Pending Review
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
                <HourglassEmptyOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: '#fb923c', mb: 0.5 }}>
              {stats?.pendingAdvertisements ?? 0}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Awaiting approval from support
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
                Service Bookings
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
                <AssignmentOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {(stats?.pendingRequests ?? 0) + (stats?.acceptedRequests ?? 0)}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              {stats?.pendingRequests ?? 0} pending customer inquiries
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
                Rating & Reviews
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(250, 204, 21, 0.12)',
                  color: '#facc15',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <StarOutlineIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {(stats?.averageRating ?? 0).toFixed(1)} ★
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              From {stats?.totalReviews ?? 0} customer reviews
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Main Sections Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Advertisements Management Shortcut */}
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
            <CampaignOutlinedIcon sx={{ color: 'primary.main', fontSize: 32 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Service Advertisements
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Create, monitor, and manage your public listings.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
            Post comprehensive service packages, specify fixed or hourly rates, upload showcase images, and track approval status from support.
          </Typography>

          <Button
            component={Link}
            to="/pro/advertisements"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 750, borderRadius: '10px', px: 3 }}
          >
            Manage Advertisements
          </Button>
        </Card>

        {/* Profile & Portfolio Shortcut */}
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
            <VerifiedUserOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32 }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Verification & Portfolio
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                Showcase past projects and maintain certified status.
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
            Upload verification documents, showcase past project case studies in your portfolio, and keep your hourly rates and biography up to date.
          </Typography>

          <Button
            component={Link}
            to="/pro/verification"
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            sx={{
              fontWeight: 750,
              borderRadius: '10px',
              px: 3,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: '#38bdf8',
                color: '#38bdf8',
              },
            }}
          >
            Verification Center
          </Button>
        </Card>
      </Box>
    </Box>
  )
}

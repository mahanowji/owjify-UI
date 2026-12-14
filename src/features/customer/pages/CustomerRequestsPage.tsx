import { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Rating,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  IconButton,
} from '@mui/material'

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import FavoriteIcon from '@mui/icons-material/Favorite'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import StarIcon from '@mui/icons-material/Star'

import { Link, useNavigate } from 'react-router-dom'
import {
  useCustomerRequests,
  useCustomerFavorites,
  useToggleFavorite,
  useCancelServiceRequest,
  useDeleteServiceRequest,
  useCreateServiceRequest,
  useCustomerCreateReview,
  useCustomerCreateReport,
  useCreateOrGetConversation,
} from '../hooks/useCustomer'
import type { ServiceRequestDto, FavoriteAdvertisementDto } from '../types/customer.types'

export function CustomerRequestsPage() {
  const navigate = useNavigate()

  // Data queries
  const { data: requestsData, isLoading: isRequestsLoading, refetch: refetchRequests } = useCustomerRequests()
  const { data: favorites = [], isLoading: isFavoritesLoading, refetch: refetchFavorites } = useCustomerFavorites()

  // Mutations
  const cancelBookingMutation = useCancelServiceRequest()
  const deleteBookingMutation = useDeleteServiceRequest()
  const createBookingMutation = useCreateServiceRequest()
  const toggleFavoriteMutation = useToggleFavorite()
  const createReviewMutation = useCustomerCreateReview()
  const createReportMutation = useCustomerCreateReport()
  const createConversationMutation = useCreateOrGetConversation()

  const requests: ServiceRequestDto[] = requestsData?.items || []

  // Main Category Tab: 'all' | 'booked' | 'favorites'
  const [activeTab, setActiveTab] = useState<'all' | 'booked' | 'favorites'>('all')

  // Review Modal State
  const [reviewTarget, setReviewTarget] = useState<ServiceRequestDto | null>(null)
  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState('')
  const [qualityRating, setQualityRating] = useState<number>(5)
  const [communicationRating, setCommunicationRating] = useState<number>(5)
  const [timelinessRating, setTimelinessRating] = useState<number>(5)
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [reviewError, setReviewError] = useState('')

  // Report Modal State (strictly for booked specialists)
  const [reportTarget, setReportTarget] = useState<ServiceRequestDto | null>(null)
  const [reportReason, setReportReason] = useState('Unprofessional communication')
  const [reportDetails, setReportDetails] = useState('')
  const [reportSuccess, setReportSuccess] = useState('')
  const [reportError, setReportError] = useState('')

  // Cancel Booking Modal State
  const [cancelTarget, setCancelTarget] = useState<ServiceRequestDto | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')

  // Delete Booking Modal State
  const [deleteTarget, setDeleteTarget] = useState<ServiceRequestDto | null>(null)
  const [deleteError, setDeleteError] = useState('')

  // Fast Booking Modal for Favorited Items
  const [favoriteBookingTarget, setFavoriteBookingTarget] = useState<any | null>(null)
  const [bookingTitle, setBookingTitle] = useState('')
  const [bookingDescription, setBookingDescription] = useState('')
  const [bookingBudget, setBookingBudget] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [bookingLocation, setBookingLocation] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [bookingError, setBookingError] = useState('')

  const getStatusInfo = (status: any) => {
    const s = String(status).toLowerCase()
    if (s === '0' || s === 'pending') {
      return { label: 'Pending Review', color: 'warning' as const, icon: <HourglassEmptyIcon sx={{ fontSize: 15 }} /> }
    }
    if (s === '1' || s === 'accepted') {
      return { label: 'Accepted', color: 'info' as const, icon: <CheckCircleOutlineIcon sx={{ fontSize: 15 }} /> }
    }
    if (s === '2' || s === 'inprogress') {
      return { label: 'In Progress', color: 'primary' as const, icon: <HourglassEmptyIcon sx={{ fontSize: 15 }} /> }
    }
    if (s === '3' || s === 'completed') {
      return { label: 'Completed', color: 'success' as const, icon: <CheckCircleOutlineIcon sx={{ fontSize: 15 }} /> }
    }
    if (s === '4' || s === 'cancelled') {
      return { label: 'Cancelled', color: 'default' as const, icon: <CancelOutlinedIcon sx={{ fontSize: 15 }} /> }
    }
    if (s === '5' || s === 'rejected') {
      return { label: 'Declined', color: 'error' as const, icon: <CancelOutlinedIcon sx={{ fontSize: 15 }} /> }
    }
    return { label: String(status), color: 'default' as const, icon: null }
  }

  const isReviewAllowed = (status: any) => {
    const s = String(status).toLowerCase()
    return s === '1' || s === 'accepted' || s === '2' || s === 'inprogress' || s === '3' || s === 'completed'
  }

  const handleOpenReview = (req: ServiceRequestDto) => {
    if (!isReviewAllowed(req.status)) return
    setReviewTarget(req)
    setRating(5)
    setComment('')
    setQualityRating(5)
    setCommunicationRating(5)
    setTimelinessRating(5)
    setReviewSuccess('')
    setReviewError('')
  }

  const handleOpenReport = (req: ServiceRequestDto) => {
    setReportTarget(req)
    setReportReason('Unprofessional communication')
    setReportDetails('')
    setReportSuccess('')
    setReportError('')
  }

  const handleOpenCancel = (req: ServiceRequestDto) => {
    setCancelTarget(req)
    setCancelReason('')
    setCancelError('')
  }

  const handleChatWithSpecialist = async (req: ServiceRequestDto) => {
    if (req.conversationId) {
      navigate(`/dashboard/chats?conversationId=${req.conversationId}`)
      return
    }

    try {
      const res = await createConversationMutation.mutateAsync({
        recipientUserId: req.professionalUserId,
        professionalProfileId: req.professionalProfileId,
        serviceRequestId: req.id,
        initialMessage: `Hi ${req.professionalName}, I am reaching out regarding booking #${req.requestNumber || req.title}.`,
      })
      const convId = (res as any)?.data?.data?.id || (res as any)?.data?.id || (res as any)?.id
      navigate(`/dashboard/chats?conversationId=${convId || ''}`)
    } catch {
      navigate('/dashboard/chats')
    }
  }

  const handleChatWithFavorite = async (fav: FavoriteAdvertisementDto) => {
    const ad = fav.advertisement
    if (!ad) return
    try {
      const res = await createConversationMutation.mutateAsync({
        professionalProfileId: ad.professionalProfileId,
        advertisementId: ad.id,
        initialMessage: `Hello ${ad.professionalName}, I am interested in your service "${ad.title}".`,
      })
      const convId = (res as any)?.data?.data?.id || (res as any)?.data?.id || (res as any)?.id
      navigate(`/dashboard/chats?conversationId=${convId || ''}`)
    } catch {
      navigate('/dashboard/chats')
    }
  }

  const handleRemoveFavorite = async (adId: string) => {
    try {
      await toggleFavoriteMutation.mutateAsync(adId)
      refetchFavorites()
    } catch {
      // Handled
    }
  }

  const handleOpenFavoriteBooking = (ad: any) => {
    setFavoriteBookingTarget(ad)
    setBookingTitle(`Booking: ${ad.title}`)
    setBookingDescription(`I would like to book your service "${ad.title}".`)
    setBookingBudget(ad.price ? String(ad.price) : '')
    setBookingDate('')
    setBookingLocation('')
    setBookingSuccess('')
    setBookingError('')
  }

  const handleSubmitFavoriteBooking = async () => {
    if (!favoriteBookingTarget) return
    if (!bookingTitle.trim()) {
      setBookingError('Please enter a booking title.')
      return
    }

    try {
      await createBookingMutation.mutateAsync({
        professionalProfileId: favoriteBookingTarget.professionalProfileId,
        advertisementId: favoriteBookingTarget.id,
        title: bookingTitle.trim(),
        description: bookingDescription.trim(),
        budget: bookingBudget ? Number(bookingBudget) : undefined,
        preferredDate: bookingDate ? new Date(bookingDate).toISOString() : undefined,
        location: bookingLocation.trim() || undefined,
      })
      setBookingSuccess('Booking request sent successfully to the specialist!')
      setTimeout(() => {
        setFavoriteBookingTarget(null)
        refetchRequests()
        setActiveTab('booked')
      }, 1200)
    } catch (err: any) {
      setBookingError(err?.response?.data?.message || 'Failed to submit booking.')
    }
  }

  const handleSubmitReview = async () => {
    if (!reviewTarget) return
    if (!comment.trim()) {
      setReviewError('Please write a brief feedback comment.')
      return
    }

    try {
      await createReviewMutation.mutateAsync({
        serviceRequestId: reviewTarget.id,
        professionalProfileId: reviewTarget.professionalProfileId,
        rating,
        comment: comment.trim(),
        qualityRating,
        communicationRating,
        timelinessRating,
      })
      setReviewSuccess('Your review has been submitted successfully!')
      setTimeout(() => {
        setReviewTarget(null)
        refetchRequests()
      }, 1200)
    } catch (err: any) {
      setReviewError(err?.response?.data?.message || 'Failed to submit review.')
    }
  }

  const handleSubmitReport = async () => {
    if (!reportTarget) return
    if (!reportDetails.trim()) {
      setReportError('Please describe the issue in detail.')
      return
    }

    try {
      await createReportMutation.mutateAsync({
        targetType: 2, // Professional
        targetId: reportTarget.professionalProfileId,
        reason: reportReason,
        details: reportDetails.trim(),
      })
      setReportSuccess('Report submitted to moderation operators.')
      setTimeout(() => {
        setReportTarget(null)
      }, 1200)
    } catch (err: any) {
      setReportError(err?.response?.data?.message || 'Failed to submit report.')
    }
  }

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return
    try {
      await cancelBookingMutation.mutateAsync({
        id: cancelTarget.id,
        reason: cancelReason.trim() || 'Cancelled by client',
      })
      setCancelTarget(null)
      refetchRequests()
    } catch (err: any) {
      setCancelError(err?.response?.data?.message || 'Failed to cancel booking.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteBookingMutation.mutateAsync(deleteTarget.id)
      setDeleteTarget(null)
      refetchRequests()
    } catch (err: any) {
      setDeleteError(err?.response?.data?.message || 'Failed to remove booking.')
    }
  }

  const isLoading = isRequestsLoading || isFavoritesLoading

  return (
    <Box>
      {/* Top Header */}
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <AssignmentOutlinedIcon sx={{ color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              My Service Bookings & Specialists
            </Typography>
          </Box>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Showing specialists who have been booked or added to your favorites.
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/explore"
          variant="contained"
          color="primary"
          startIcon={<StorefrontOutlinedIcon />}
          sx={{
            borderRadius: '10px',
            fontWeight: 800,
            px: 2.5,
            boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
          }}
        >
          Explore Marketplace
        </Button>
      </Box>

      {/* Tabs Filter: All / Booked Services / Saved Favorites */}
      <Box sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          sx={{
            '& .MuiTab-root': {
              fontWeight: 750,
              fontSize: '0.88rem',
              textTransform: 'none',
              minHeight: 44,
            },
          }}
        >
          <Tab
            value="all"
            label={`All Items (${requests.length + favorites.length})`}
          />
          <Tab
            value="booked"
            label={`Booked Services (${requests.length})`}
            icon={<AssignmentOutlinedIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
          />
          <Tab
            value="favorites"
            label={`Saved Favorites (${favorites.length})`}
            icon={<FavoriteIcon sx={{ fontSize: 17, color: '#fb7185' }} />}
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {/* Main Content Area */}
      {isLoading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={36} />
          <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '0.9rem' }}>
            Loading your bookings and saved specialists...
          </Typography>
        </Box>
      ) : (activeTab === 'all' && requests.length === 0 && favorites.length === 0) ||
        (activeTab === 'booked' && requests.length === 0) ||
        (activeTab === 'favorites' && favorites.length === 0) ? (
        <Card
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px dashed',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <AssignmentOutlinedIcon sx={{ fontSize: 56, color: 'text.secondary', opacity: 0.35, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            {activeTab === 'booked'
              ? 'No service bookings yet'
              : activeTab === 'favorites'
              ? 'No saved favorites yet'
              : 'No bookings or favorited specialists found'}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', maxWidth: 440, mx: 'auto', mb: 3 }}>
            Only specialists who have been booked or added to your favorites appear here. Explore verified specialists on the marketplace!
          </Typography>
          <Button
            component={Link}
            to="/explore"
            variant="contained"
            color="primary"
            sx={{ borderRadius: '10px', fontWeight: 750, px: 3 }}
          >
            Explore Marketplace
          </Button>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Section 1: Booked Services */}
          {(activeTab === 'all' || activeTab === 'booked') &&
            requests.map((req: ServiceRequestDto) => {
              const statusInfo = getStatusInfo(req.status)
              const reviewEnabled = isReviewAllowed(req.status)
              const isCancellable = ['0', '1', 'pending', 'accepted'].includes(String(req.status).toLowerCase())

              return (
                <Card
                  key={`req-${req.id}`}
                  sx={{
                    borderRadius: '16px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 'var(--card-shadow)',
                    transition: 'border-color 0.2s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                    {/* Top Line: Request Number, Title, Status & Reviewed Chip */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5, flexWrap: 'wrap' }}>
                          <Typography
                            variant="h6"
                            fontWeight={850}
                            sx={{ color: 'text.primary', fontSize: '1.05rem', letterSpacing: '-0.01em' }}
                          >
                            {req.title}
                          </Typography>
                          {req.requestNumber && (
                            <Chip
                              label={`#${req.requestNumber}`}
                              size="small"
                              sx={{ fontWeight: 800, fontSize: '0.72rem', bgcolor: 'action.hover' }}
                            />
                          )}
                          <Chip
                            label="Booked Service"
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 750, fontSize: '0.7rem' }}
                          />
                        </Box>
                        {req.advertisementTitle && (
                          <Typography sx={{ fontSize: '0.8rem', color: 'primary.main', fontWeight: 650 }}>
                            Service: {req.advertisementTitle}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        {req.hasReview && (
                          <Chip
                            icon={<StarIcon sx={{ fontSize: '14px !important', color: '#facc15' }} />}
                            label="Reviewed"
                            size="small"
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.74rem',
                              bgcolor: 'rgba(250, 204, 21, 0.12)',
                              color: '#eab308',
                              border: '1px solid rgba(250, 204, 21, 0.3)',
                            }}
                          />
                        )}
                        <Chip
                          icon={statusInfo.icon || undefined}
                          label={statusInfo.label}
                          color={statusInfo.color}
                          size="small"
                          sx={{ fontWeight: 800, fontSize: '0.76rem', px: 0.8 }}
                        />
                      </Box>
                    </Box>

                    {/* Description */}
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6, mb: 2.5 }}>
                      {req.description}
                    </Typography>

                    <Divider sx={{ borderColor: 'divider', mb: 2 }} />

                    {/* Specialist & Booking Meta + Action Buttons */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                      }}
                    >
                      {/* Specialist Profile with Verified Specialist Logo */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          src={req.professionalAvatarUrl}
                          alt={req.professionalName}
                          sx={{
                            width: 42,
                            height: 42,
                            bgcolor: 'primary.main',
                            color: '#ffffff',
                            fontWeight: 800,
                          }}
                        >
                          {req.professionalName?.charAt(0) || 'P'}
                        </Avatar>
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary' }}>
                              {req.professionalName}
                            </Typography>
                            {(req.isProfessionalVerified || (req as any).verificationStatus === 2 || (req as any).verificationStatus === 'Verified') && (
                              <Tooltip title="Verified Marketplace Specialist" arrow>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#38bdf8' }} />
                              </Tooltip>
                            )}
                          </Box>
                          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                            {req.professionalHeadline || 'Marketplace Specialist'}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Meta: Budget, Location, Date */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
                        {req.budget !== undefined && req.budget !== null && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AttachMoneyOutlinedIcon sx={{ fontSize: 18, color: '#34d399' }} />
                            <Typography fontWeight={800} sx={{ fontSize: '0.86rem', color: 'text.primary' }}>
                              ${req.budget}
                            </Typography>
                          </Box>
                        )}

                        {req.location && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationOnOutlinedIcon sx={{ fontSize: 18, color: '#38bdf8' }} />
                            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                              {req.location}
                            </Typography>
                          </Box>
                        )}

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarMonthOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                          <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                            {new Date(req.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Actions: Chat, Leave Review (Only when accepted/completed), Report, Delete */}
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<ChatOutlinedIcon />}
                          onClick={() => handleChatWithSpecialist(req)}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 750,
                            fontSize: '0.78rem',
                            borderColor: 'divider',
                            color: 'text.primary',
                            '&:hover': {
                              borderColor: 'primary.main',
                              color: 'primary.main',
                            },
                          }}
                        >
                          Chat
                        </Button>

                        {/* Review button: Allowed only after booking is accepted/completed */}
                        <Tooltip
                          title={
                            reviewEnabled
                              ? req.hasReview
                                ? 'Update your review'
                                : 'Leave feedback and ratings'
                              : 'Reviews can only be submitted after the booking request has been accepted by the specialist'
                          }
                          arrow
                        >
                          <span>
                            <Button
                              variant={req.hasReview ? 'outlined' : 'contained'}
                              size="small"
                              color="primary"
                              disabled={!reviewEnabled}
                              startIcon={<RateReviewOutlinedIcon />}
                              onClick={() => handleOpenReview(req)}
                              sx={{
                                borderRadius: '10px',
                                fontWeight: 750,
                                fontSize: '0.78rem',
                                boxShadow: req.hasReview || !reviewEnabled ? 'none' : '0 2px 8px rgba(168, 85, 247, 0.3)',
                              }}
                            >
                              {req.hasReview ? 'Edit Review' : 'Review'}
                            </Button>
                          </span>
                        </Tooltip>

                        {/* Report button: Permitted because specialist is booked */}
                        <Tooltip title="Report issue to moderation operators" arrow>
                          <Button
                            variant="outlined"
                            size="small"
                            color="error"
                            startIcon={<ReportProblemOutlinedIcon />}
                            onClick={() => handleOpenReport(req)}
                            sx={{
                              borderRadius: '10px',
                              fontWeight: 750,
                              fontSize: '0.78rem',
                            }}
                          >
                            Report
                          </Button>
                        </Tooltip>

                        {isCancellable && (
                          <Tooltip title="Cancel Booking Request">
                            <Button
                              variant="text"
                              size="small"
                              color="inherit"
                              onClick={() => handleOpenCancel(req)}
                              sx={{
                                color: 'text.secondary',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                '&:hover': { color: 'error.main' },
                              }}
                            >
                              Cancel
                            </Button>
                          </Tooltip>
                        )}

                        {/* Delete / Remove Booking button */}
                        <Tooltip title="Remove booking from list">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setDeleteTarget(req)
                              setDeleteError('')
                            }}
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: '8px',
                              color: '#fb7185',
                              p: 0.7,
                              '&:hover': {
                                bgcolor: 'rgba(251, 113, 133, 0.1)',
                                borderColor: '#fb7185',
                              },
                            }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              )
            })}

          {/* Section 2: Saved Favorites (if tab is all or favorites) */}
          {(activeTab === 'all' || activeTab === 'favorites') &&
            favorites.map((fav: FavoriteAdvertisementDto) => {
              const ad = fav.advertisement
              if (!ad) return null

              return (
                <Card
                  key={`fav-${fav.id}`}
                  sx={{
                    borderRadius: '16px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 'var(--card-shadow)',
                    transition: 'border-color 0.2s ease',
                    '&:hover': {
                      borderColor: '#fb7185',
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                    {/* Top Line */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5, flexWrap: 'wrap', gap: 1.5 }}>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5, flexWrap: 'wrap' }}>
                          <Typography
                            variant="h6"
                            fontWeight={850}
                            sx={{ color: 'text.primary', fontSize: '1.02rem' }}
                          >
                            {ad.title}
                          </Typography>
                          <Chip
                            icon={<FavoriteIcon sx={{ fontSize: '14px !important', color: '#fb7185' }} />}
                            label="Saved Favorite"
                            size="small"
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              bgcolor: 'rgba(251, 113, 133, 0.12)',
                              color: '#fb7185',
                              border: '1px solid rgba(251, 113, 133, 0.3)',
                            }}
                          />
                        </Box>
                        <Typography sx={{ fontSize: '0.8rem', color: 'primary.main', fontWeight: 650 }}>
                          Category: {ad.categoryName || 'Specialist Service'}
                        </Typography>
                      </Box>

                      {/* Price Badge */}
                      <Chip
                        label={`$${ad.price} ${ad.priceType === 1 ? '/hr' : 'Fixed'}`}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(52, 211, 153, 0.12)',
                          color: '#34d399',
                          fontWeight: 850,
                          fontSize: '0.78rem',
                          border: '1px solid rgba(52, 211, 153, 0.3)',
                        }}
                      />
                    </Box>

                    {/* Description */}
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.86rem', lineHeight: 1.6, mb: 2 }}>
                      {ad.description}
                    </Typography>

                    <Divider sx={{ borderColor: 'divider', mb: 2 }} />

                    {/* Specialist Row + Actions */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                      }}
                    >
                      {/* Specialist Info */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          src={ad.professionalAvatarUrl}
                          alt={ad.professionalName}
                          sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontWeight: 800 }}
                        >
                          {ad.professionalName?.charAt(0) || 'P'}
                        </Avatar>
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <Typography fontWeight={800} sx={{ fontSize: '0.88rem', color: 'text.primary' }}>
                              {ad.professionalName}
                            </Typography>
                            {(ad.isProfessionalVerified || (ad as any).verificationStatus === 2 || (ad as any).verificationStatus === 'Verified') && (
                              <Tooltip title="Verified Marketplace Specialist" arrow>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#38bdf8' }} />
                              </Tooltip>
                            )}
                          </Box>
                          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                            Favorited Specialist
                          </Typography>
                        </Box>
                      </Box>

                      {/* Actions: Inquire & Chat, Book Service, Remove */}
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<ChatOutlinedIcon />}
                          onClick={() => handleChatWithFavorite(fav)}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 750,
                            fontSize: '0.78rem',
                            borderColor: 'divider',
                            color: 'text.primary',
                          }}
                        >
                          Inquire & Chat
                        </Button>

                        <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          startIcon={<AssignmentOutlinedIcon />}
                          onClick={() => handleOpenFavoriteBooking(ad)}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            boxShadow: '0 2px 8px rgba(168, 85, 247, 0.3)',
                          }}
                        >
                          Book Service
                        </Button>

                        <Tooltip title="Remove from Favorites">
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveFavorite(ad.id)}
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: '8px',
                              color: '#fb7185',
                              '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.1)', borderColor: '#fb7185' },
                            }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              )
            })}
        </Box>
      )}

      {/* Review Modal */}
      <Dialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, fontSize: '1.2rem', pb: 1 }}>
          Leave Review & Rating
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 3 }}>
            Share your feedback on specialist <strong>{reviewTarget?.professionalName}</strong> for booking "{reviewTarget?.title}". Reviews are visible publicly to everyone.
          </Typography>

          {reviewSuccess && <Alert severity="success" sx={{ mb: 2 }}>{reviewSuccess}</Alert>}
          {reviewError && <Alert severity="error" sx={{ mb: 2 }}>{reviewError}</Alert>}

          {/* Overall Rating */}
          <Box sx={{ mb: 2.5, textAlign: 'center', p: 2, bgcolor: 'action.hover', borderRadius: '12px' }}>
            <Typography fontWeight={750} sx={{ fontSize: '0.88rem', mb: 1 }}>
              Overall Experience Rating
            </Typography>
            <Rating
              value={rating}
              onChange={(_, val) => setRating(val || 5)}
              size="large"
              emptyIcon={<StarIcon style={{ opacity: 0.3 }} fontSize="inherit" />}
            />
          </Box>

          {/* Sub Ratings */}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5, mb: 3 }}>
            <Box sx={{ textAlign: 'center', p: 1, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, mb: 0.5 }}>Quality</Typography>
              <Rating value={qualityRating} onChange={(_, v) => setQualityRating(v || 5)} size="small" />
            </Box>
            <Box sx={{ textAlign: 'center', p: 1, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, mb: 0.5 }}>Communication</Typography>
              <Rating value={communicationRating} onChange={(_, v) => setCommunicationRating(v || 5)} size="small" />
            </Box>
            <Box sx={{ textAlign: 'center', p: 1, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, mb: 0.5 }}>Timeliness</Typography>
              <Rating value={timelinessRating} onChange={(_, v) => setTimelinessRating(v || 5)} size="small" />
            </Box>
          </Box>

          <TextField
            fullWidth
            label="Review Feedback"
            placeholder="Describe your collaboration, communication, and overall quality..."
            multiline
            rows={4}
            value={comment}
            onChange={e => setComment(e.target.value)}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setReviewTarget(null)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitReview}
            disabled={createReviewMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 750, px: 3 }}
          >
            {createReviewMutation.isPending ? <CircularProgress size={16} /> : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report Specialist Modal (Only permitted because user booked with this specialist) */}
      <Dialog
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, fontSize: '1.2rem', pb: 1, color: '#fb7185' }}>
          Report Specialist
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 3 }}>
            Flag an issue regarding specialist <strong>{reportTarget?.professionalName}</strong> for your booked service. Moderation operators review all reports.
          </Typography>

          {reportSuccess && <Alert severity="success" sx={{ mb: 2 }}>{reportSuccess}</Alert>}
          {reportError && <Alert severity="error" sx={{ mb: 2 }}>{reportError}</Alert>}

          <FormControl fullWidth size="small" sx={{ mb: 2.5 }}>
            <InputLabel>Reason for Report</InputLabel>
            <Select
              value={reportReason}
              label="Reason for Report"
              onChange={e => setReportReason(e.target.value)}
              sx={{ borderRadius: '10px' }}
            >
              <MenuItem value="Unprofessional communication">Unprofessional communication</MenuItem>
              <MenuItem value="Failure to deliver agreed requirements">Failure to deliver agreed requirements</MenuItem>
              <MenuItem value="Missed deadlines without notice">Missed deadlines without notice</MenuItem>
              <MenuItem value="Attempting to solicit off-platform payment">Attempting to solicit off-platform payment</MenuItem>
              <MenuItem value="Inappropriate behavior">Inappropriate behavior</MenuItem>
              <MenuItem value="Other issue">Other issue</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Details & Explanations"
            placeholder="Please provide specific context, dates, or relevant details for operators..."
            multiline
            rows={4}
            value={reportDetails}
            onChange={e => setReportDetails(e.target.value)}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setReportTarget(null)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleSubmitReport}
            disabled={createReportMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 750, px: 3 }}
          >
            {createReportMutation.isPending ? <CircularProgress size={16} /> : 'Submit Report'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Booking Confirmation Modal */}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, fontSize: '1.15rem', pb: 1 }}>
          Cancel Booking Request?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2 }}>
            Are you sure you want to cancel booking "#{cancelTarget?.requestNumber || cancelTarget?.title}"?
          </Typography>

          {cancelError && <Alert severity="error" sx={{ mb: 2 }}>{cancelError}</Alert>}

          <TextField
            fullWidth
            label="Reason for cancellation (optional)"
            size="small"
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setCancelTarget(null)} sx={{ color: 'text.secondary' }}>
            Keep Booking
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmCancel}
            disabled={cancelBookingMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 750 }}
          >
            {cancelBookingMutation.isPending ? <CircularProgress size={16} /> : 'Confirm Cancel'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete / Remove Booking Confirmation Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, fontSize: '1.15rem', pb: 1, color: '#fb7185' }}>
          Remove Booking from List?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2 }}>
            Are you sure you want to remove booking "#{deleteTarget?.requestNumber || deleteTarget?.title}" with specialist <strong>{deleteTarget?.professionalName}</strong> from your records?
          </Typography>

          {deleteError && <Alert severity="error" sx={{ mb: 2 }}>{deleteError}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ color: 'text.secondary' }}>
            Keep
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleteBookingMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 750 }}
          >
            {deleteBookingMutation.isPending ? <CircularProgress size={16} /> : 'Confirm Remove'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Fast Booking Modal for Favorited Items */}
      <Dialog
        open={Boolean(favoriteBookingTarget)}
        onClose={() => setFavoriteBookingTarget(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, fontSize: '1.2rem', pb: 1 }}>
          Book Favorited Service
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2.5 }}>
            Booking service with specialist <strong>{favoriteBookingTarget?.professionalName}</strong>.
          </Typography>

          {bookingSuccess && <Alert severity="success" sx={{ mb: 2 }}>{bookingSuccess}</Alert>}
          {bookingError && <Alert severity="error" sx={{ mb: 2 }}>{bookingError}</Alert>}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Booking Request Title"
              value={bookingTitle}
              onChange={e => setBookingTitle(e.target.value)}
              size="small"
              required
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                fullWidth
                label="Budget / Agreed Price ($)"
                type="number"
                value={bookingBudget}
                onChange={e => setBookingBudget(e.target.value)}
                size="small"
              />
              <TextField
                fullWidth
                label="Preferred Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={bookingDate}
                onChange={e => setBookingDate(e.target.value)}
                size="small"
              />
            </Box>

            <TextField
              fullWidth
              label="Location / Remote Preference"
              placeholder="e.g. Remote, or New York, NY"
              value={bookingLocation}
              onChange={e => setBookingLocation(e.target.value)}
              size="small"
            />

            <TextField
              fullWidth
              label="Project Scope & Instructions"
              multiline
              rows={4}
              value={bookingDescription}
              onChange={e => setBookingDescription(e.target.value)}
              size="small"
              required
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setFavoriteBookingTarget(null)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitFavoriteBooking}
            disabled={createBookingMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 800, px: 3 }}
          >
            {createBookingMutation.isPending ? <CircularProgress size={16} /> : 'Confirm Booking'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

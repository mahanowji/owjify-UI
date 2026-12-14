import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Rating,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import VerifiedIcon from '@mui/icons-material/Verified'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import CloseIcon from '@mui/icons-material/Close'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import SendIcon from '@mui/icons-material/Send'

import { marketplaceApi } from '../api/marketplaceApi'
import { useAuth } from '../../auth/context/AuthContext'
import type { AdvertisementDetailDto } from '../../professional/types/professional.types'

function resolveImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop'
  }
  const clean = url.trim()
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('data:')) {
    return clean
  }
  const baseUrl = (import.meta.env.VITE_API_URL as string)?.replace(/\/api\/?$/, '') || ''
  return baseUrl ? `${baseUrl}${clean.startsWith('/') ? '' : '/'}${clean}` : clean
}

export function AdvertisementDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [ad, setAd] = useState<AdvertisementDetailDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeImage, setActiveImage] = useState<string>('')
  const [isFavorited, setIsFavorited] = useState(false)
  const [zoomImage, setZoomImage] = useState<string | null>(null)

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([])
  const [isReviewsLoading, setIsReviewsLoading] = useState(false)

  // Chat Dialog
  const [openChatDialog, setOpenChatDialog] = useState(false)
  const [chatMessage, setChatMessage] = useState('')
  const [isStartingChat, setIsStartingChat] = useState(false)

  // Review Dialog
  const [openReviewDialog, setOpenReviewDialog] = useState(false)
  const [rating, setRating] = useState<number>(5)
  const [qualityRating, setQualityRating] = useState<number>(5)
  const [communicationRating, setCommunicationRating] = useState<number>(5)
  const [timelinessRating, setTimelinessRating] = useState<number>(5)
  const [comment, setComment] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  // Report Dialog (Strictly separate from support tickets)
  const [openReportDialog, setOpenReportDialog] = useState(false)
  const [reportReason, setReportReason] = useState('Inappropriate Content')
  const [reportDetails, setReportDetails] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)

  // Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info'>('success')

  const handleBack = () => {
    // If navigation history exists in the current tab
    if (window.history.length > 1 && window.history.state && (window.history.state as any).idx > 0) {
      navigate(-1)
      return
    }

    // If opened in a separate window/tab
    if (window.opener) {
      window.close()
      return
    }

    // Check referrer
    if (document.referrer && document.referrer.includes('/operator/reports')) {
      navigate('/operator/reports')
      return
    }
    if (document.referrer && document.referrer.includes('/admin/reports')) {
      navigate('/admin/reports')
      return
    }
    if (document.referrer && document.referrer.includes('/dashboard/support')) {
      navigate('/dashboard/support?tab=reports')
      return
    }

    // Fallback
    navigate(-1)
    setTimeout(() => {
      if (window.location.pathname.includes('/ad/')) {
        navigate('/explore')
      }
    }, 120)
  }

  useEffect(() => {
    if (!id) return

    const loadData = async () => {
      setIsLoading(true)
      try {
        const res = await marketplaceApi.getAdvertisementById(id)
        const adData = res.data?.data || (res.data as any)
        if (adData && (adData.id || adData.title)) {
          setAd(adData)
          const anyAd = adData as any
          const primaryCandidate =
            adData.primaryImageUrl ||
            (adData.imageUrls && adData.imageUrls.length > 0 ? adData.imageUrls[0] : null) ||
            (adData.images && adData.images.length > 0 ? (adData.images[0]?.imageUrl || adData.images[0]) : null) ||
            anyAd.coverImageUrl ||
            anyAd.imageUrl ||
            null

          setActiveImage(resolveImageUrl(primaryCandidate))

          // Load reviews
          loadReviews(id, adData.professionalProfileId)
        }
      } catch (err: any) {
        setToastSeverity('error')
        setToastMessage(err?.response?.data?.message || 'Failed to load advertisement details.')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [id])

  const loadReviews = async (adId: string, proId?: string) => {
    setIsReviewsLoading(true)
    try {
      // First try ad reviews, then pro reviews
      const res = await marketplaceApi.getAdvertisementReviews(adId, 1, 30)
      if (res.data?.data?.items) {
        setReviews(res.data.data.items)
      } else if (proId) {
        const proRes = await marketplaceApi.getProfessionalReviews(proId, 1, 30)
        if (proRes.data?.data?.items) {
          setReviews(proRes.data.data.items)
        }
      }
    } catch {
      // Reviews might be empty
      setReviews([])
    } finally {
      setIsReviewsLoading(false)
    }
  }

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!ad) return

    try {
      const res = await marketplaceApi.toggleFavorite(ad.id)
      const nextFav = res.data?.data?.isFavorited ?? !isFavorited
      setIsFavorited(nextFav)
      setToastSeverity('info')
      setToastMessage(nextFav ? 'Added to favorites' : 'Removed from favorites')
    } catch {
      setToastSeverity('error')
      setToastMessage('Could not update favorites.')
    }
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setToastSeverity('success')
      setToastMessage('Link copied to clipboard!')
    }
  }

  // Handle direct connect / start chat
  const handleStartChat = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!ad) return

    const recipientUserId = (ad as any).userId || (ad as any).professionalUserId || ad.professionalProfileId
    setIsStartingChat(true)
    try {
      const res = await marketplaceApi.startConversation(
        recipientUserId,
        ad.id,
        chatMessage.trim() || `Inquiry regarding your advertisement: ${ad.title}`
      )
      const convId = res.data?.data?.id
      setOpenChatDialog(false)

      const targetPath = (user as any)?.role === 'Professional' ? '/pro/chats' : '/dashboard/chats'
      navigate(`${targetPath}?conversationId=${convId}`)
    } catch (err: any) {
      setToastSeverity('error')
      setToastMessage(err?.response?.data?.message || 'Failed to start conversation.')
    } finally {
      setIsStartingChat(false)
    }
  }

  // Handle direct review submission (NO booking required!)
  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!ad) return
    if (!comment.trim()) {
      setToastSeverity('error')
      setToastMessage('Please write a comment for your review.')
      return
    }

    setIsSubmittingReview(true)
    try {
      await marketplaceApi.submitReview({
        advertisementId: ad.id,
        professionalProfileId: ad.professionalProfileId,
        rating,
        comment: comment.trim(),
        qualityRating,
        communicationRating,
        timelinessRating,
      })

      setToastSeverity('success')
      setToastMessage('Thank you! Your review has been submitted successfully.')
      setOpenReviewDialog(false)
      setComment('')

      // Reload reviews
      loadReviews(ad.id, ad.professionalProfileId)
    } catch (err: any) {
      setToastSeverity('error')
      setToastMessage(err?.response?.data?.message || 'Failed to submit review.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  // Handle report (strictly separated from tickets)
  const handleSubmitReport = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!ad) return
    if (!reportDetails.trim()) {
      setToastSeverity('error')
      setToastMessage('Please provide details for the report.')
      return
    }

    setIsSubmittingReport(true)
    try {
      await marketplaceApi.submitReport({
        targetType: 3, // Advertisement
        targetId: ad.id,
        reason: reportReason,
        details: reportDetails.trim(),
      })

      setToastSeverity('success')
      setToastMessage('Report submitted. Our moderation team will review this advertisement.')
      setOpenReportDialog(false)
      setReportDetails('')
    } catch (err: any) {
      setToastSeverity('error')
      setToastMessage(err?.response?.data?.message || 'Failed to submit report.')
    } finally {
      setIsSubmittingReport(false)
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ py: 12, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  if (!ad) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h5" fontWeight={800} sx={{ color: 'text.primary', mb: 2 }}>
          Advertisement Not Found
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 4 }}>
          The advertisement you are looking for may have been removed or is temporarily unavailable.
        </Typography>
        <Button variant="contained" color="primary" onClick={() => navigate('/explore')}>
          Back to Explore
        </Button>
      </Container>
    )
  }

  const isVerified = Boolean(
    (ad as any).isProfessionalVerified ??
    (ad as any).isVerified ??
    false
  )

  const avgRating = reviews.length > 0
    ? Number((reviews.reduce((sum: number, r: any) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1))
    : Number(ad.professionalRating || (ad as any).rating || 0)

  const totalReviewsCount = reviews.length > 0 ? reviews.length : Number((ad as any).totalReviews || 0)

  const qualityPercent = reviews.length > 0
    ? Math.round((reviews.reduce((acc: number, r: any) => acc + (Number(r.qualityRating) || 5), 0) / (reviews.length * 5)) * 100)
    : (avgRating > 0 ? Math.round((avgRating / 5) * 100) : 100)

  const communicationPercent = reviews.length > 0
    ? Math.round((reviews.reduce((acc: number, r: any) => acc + (Number(r.communicationRating) || 5), 0) / (reviews.length * 5)) * 100)
    : (avgRating > 0 ? Math.round((avgRating / 5) * 100) : 100)

  const timelinessPercent = reviews.length > 0
    ? Math.round((reviews.reduce((acc: number, r: any) => acc + (Number(r.timelinessRating) || 5), 0) / (reviews.length * 5)) * 100)
    : (avgRating > 0 ? Math.round((avgRating / 5) * 100) : 100)

  const allImages: string[] = []
  if (ad) {
    if (ad.primaryImageUrl) {
      const u = resolveImageUrl(ad.primaryImageUrl)
      if (!allImages.includes(u)) allImages.push(u)
    }
    if (ad.imageUrls && Array.isArray(ad.imageUrls)) {
      ad.imageUrls.forEach((url: string) => {
        const u = resolveImageUrl(url)
        if (u && !allImages.includes(u)) allImages.push(u)
      })
    }
    if (ad.images && Array.isArray(ad.images)) {
      ad.images.forEach((img: any) => {
        const u = resolveImageUrl(typeof img === 'string' ? img : img?.imageUrl)
        if (u && !allImages.includes(u)) allImages.push(u)
      })
    }
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', pb: 10 }}>
      {/* Top Fixed Navigation Bar - Never scrolls */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(9, 14, 23, 0.95)' : 'rgba(255, 255, 255, 0.95)'),
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 1.5,
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                borderRadius: '10px',
                '&:hover': { color: 'text.primary' },
              }}
            >
              Back
            </Button>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Share this ad">
                <IconButton
                  onClick={handleShare}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    bgcolor: 'background.paper',
                  }}
                >
                  <ShareOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title={isFavorited ? 'Remove favorite' : 'Save to favorites'}>
                <IconButton
                  onClick={handleToggleFavorite}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    bgcolor: 'background.paper',
                    color: isFavorited ? '#fb7185' : 'inherit',
                  }}
                >
                  {isFavorited ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Report violation (Strictly Moderation)">
                <IconButton
                  onClick={() => setOpenReportDialog(true)}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    bgcolor: 'background.paper',
                    color: 'text.secondary',
                    '&:hover': { color: '#fb7185' },
                  }}
                >
                  <ReportProblemOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ pt: 11 }}>

        {/* Main Grid: Ad Details & Specialist Card */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 4 }}>
          {/* Left Column: Visuals, Title, Description, Reviews */}
          <Box>
            {/* Gallery */}
            <Card
              sx={{
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                p: 2.5,
                mb: 3,
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  height: { xs: 260, sm: 380, md: 440 },
                  borderRadius: '14px',
                  overflow: 'hidden',
                  bgcolor: '#090e17',
                  cursor: 'pointer',
                  mb: 2,
                }}
                onClick={() => setZoomImage(activeImage)}
              >
                <Box
                  component="img"
                  src={
                    activeImage ||
                    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop'
                  }
                  alt={ad.title}
                  onError={(e: any) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop'
                  }}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease',
                    '&:hover': { transform: 'scale(1.02)' },
                  }}
                />

                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 14,
                    right: 14,
                    bgcolor: 'rgba(9, 14, 23, 0.85)',
                    px: 1.5,
                    py: 0.6,
                    borderRadius: '8px',
                    fontSize: '0.76rem',
                    color: '#ffffff',
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  Click to zoom
                </Box>
              </Box>

              {/* Thumbnails */}
              {allImages.length > 1 && (
                <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1 }}>
                  {allImages.map((imgUrl: string, idx: number) => (
                    <Box
                      key={idx}
                      component="img"
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      onClick={() => setActiveImage(imgUrl)}
                      onError={(e: any) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&auto=format&fit=crop'
                      }}
                      sx={{
                        width: 72,
                        height: 72,
                        borderRadius: '10px',
                        objectFit: 'cover',
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: activeImage === imgUrl ? 'primary.main' : 'transparent',
                        transition: 'all 0.2s ease',
                        '&:hover': { borderColor: 'primary.main' },
                      }}
                    />
                  ))}
                </Box>
              )}
            </Card>

            {/* Title, Badges & Price */}
            <Card
              sx={{
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                p: { xs: 2.5, md: 3.5 },
                mb: 3,
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5, flexWrap: 'wrap' }}>
                <Chip
                  label={ad.categoryName || 'Service'}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(168, 85, 247, 0.12)',
                    color: 'primary.main',
                    fontWeight: 800,
                    borderRadius: '8px',
                  }}
                />
                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                  Posted {new Date(ad.createdAt).toLocaleDateString()}
                </Typography>
              </Box>

              <Typography
                variant="h4"
                fontWeight={850}
                sx={{ color: 'text.primary', mb: 2, letterSpacing: '-0.02em', fontSize: { xs: '1.4rem', md: '1.85rem' } }}
              >
                {ad.title}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 3 }}>
                <Typography
                  variant="h4"
                  fontWeight={900}
                  sx={{
                    color: 'primary.main',
                    letterSpacing: '-0.03em',
                  }}
                >
                  ${ad.price}
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.95rem' }}>
                  {ad.priceType === 1 ? '/ hour' : 'Fixed Project'}
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1.5 }}>
                Description
              </Typography>
              <Typography
                sx={{
                  color: 'text.secondary',
                  lineHeight: 1.8,
                  fontSize: '0.95rem',
                  whiteSpace: 'pre-line',
                }}
              >
                {ad.description}
              </Typography>
            </Card>

            {/* Reviews & Ratings Section (نمایش دقیق ریویوها) */}
            <Card
              sx={{
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                p: { xs: 2.5, md: 3.5 },
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 3,
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary' }}>
                    Client Reviews & Ratings
                  </Typography>
                  <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mt: 0.3 }}>
                    Feedback and transparent ratings from customers who connected with this specialist.
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<RateReviewOutlinedIcon />}
                  onClick={() => setOpenReviewDialog(true)}
                  sx={{
                    borderRadius: '10px',
                    fontWeight: 800,
                    px: 2.5,
                  }}
                >
                  Write a Review
                </Button>
              </Box>

              {/* Rating Overview Box */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 2fr' },
                  gap: 3,
                  p: 3,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f8fafc'),
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  mb: 3.5,
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="h2" fontWeight={900} sx={{ color: 'text.primary', lineHeight: 1 }}>
                    {avgRating.toFixed(1)}
                  </Typography>
                  <Rating value={avgRating} precision={0.1} readOnly sx={{ color: '#fbbf24', my: 1 }} />
                  <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', fontWeight: 650 }}>
                    Based on {totalReviewsCount} {totalReviewsCount === 1 ? 'review' : 'reviews'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, justifyContent: 'center' }}>
                  {[
                    { label: 'Quality of Work', val: qualityPercent },
                    { label: 'Communication & Clarity', val: communicationPercent },
                    { label: 'Timeliness & Delivery', val: timelinessPercent },
                  ].map(stat => (
                    <Box key={stat.label}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.primary' }}>
                          {stat.label}
                        </Typography>
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                          {stat.val}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={stat.val}
                        sx={{
                          height: 7,
                          borderRadius: 4,
                          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                          '& .MuiLinearProgress-bar': { bgcolor: 'primary.main', borderRadius: 4 },
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* Reviews List */}
              {isReviewsLoading ? (
                <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
                  <CircularProgress color="primary" />
                </Box>
              ) : reviews.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <RateReviewOutlinedIcon sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.4, mb: 1.5 }} />
                  <Typography fontWeight={800} sx={{ color: 'text.primary', mb: 0.5 }}>
                    No reviews yet
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.86rem', mb: 2 }}>
                    Be the first customer to rate and review this specialist's work!
                  </Typography>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<RateReviewOutlinedIcon />}
                    onClick={() => setOpenReviewDialog(true)}
                    sx={{ borderRadius: '10px', fontWeight: 750 }}
                  >
                    Leave First Review
                  </Button>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {reviews.map((rev: any) => (
                    <Box
                      key={rev.id}
                      sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#ffffff'),
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar
                            src={rev.customerAvatarUrl}
                            sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontWeight: 800, fontSize: '0.85rem' }}
                          >
                            {rev.customerName?.charAt(0) || 'C'}
                          </Avatar>
                          <Box>
                            <Typography fontWeight={750} sx={{ fontSize: '0.9rem', color: 'text.primary' }}>
                              {rev.customerName || 'Verified Client'}
                            </Typography>
                            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        </Box>

                        <Rating value={rev.rating || 5} readOnly size="small" sx={{ color: '#fbbf24' }} />
                      </Box>

                      <Typography sx={{ fontSize: '0.88rem', color: 'text.primary', lineHeight: 1.6 }}>
                        {rev.comment}
                      </Typography>

                      {/* Specialist Reply if exists */}
                      {rev.reply && (
                        <Box
                          sx={{
                            mt: 2,
                            p: 2,
                            borderRadius: '10px',
                            bgcolor: 'action.hover',
                            borderLeft: '3px solid',
                            borderColor: 'primary.main',
                          }}
                        >
                          <Typography fontWeight={750} sx={{ fontSize: '0.8rem', color: 'primary.main', mb: 0.5 }}>
                            Specialist Response ({rev.reply.professionalName || ad.professionalName}):
                          </Typography>
                          <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                            {rev.reply.content}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
            </Card>
          </Box>

          {/* Right Column: Specialist Profile & Direct Actions */}
          <Box>
            <Card
              sx={{
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                p: 3,
                boxShadow: 'var(--card-shadow)',
                position: 'sticky',
                top: 24,
              }}
            >
              {/* Specialist Header */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 3 }}>
                <Avatar
                  src={(ad as any).professionalAvatarUrl || (ad as any).avatarUrl}
                  sx={{
                    width: 80,
                    height: 80,
                    mb: 2,
                    bgcolor: 'primary.main',
                    fontWeight: 800,
                    fontSize: '1.8rem',
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.25)',
                  }}
                >
                  {ad.professionalName?.charAt(0) || 'P'}
                </Avatar>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, justifyContent: 'center' }}>
                  <Typography variant="h6" fontWeight={850} sx={{ color: 'text.primary' }}>
                    {ad.professionalName}
                  </Typography>

                  {isVerified && (
                    <Tooltip title="Verified Professional Specialist" arrow>
                      <VerifiedIcon sx={{ fontSize: 20, color: '#38bdf8' }} />
                    </Tooltip>
                  )}
                </Box>

                <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', mt: 0.3, mb: 1 }}>
                  {ad.categoryName || 'Marketplace Specialist'}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, justifyContent: 'center' }}>
                  <Rating value={avgRating} precision={0.1} readOnly size="small" sx={{ color: '#fbbf24' }} />
                  <Typography fontWeight={800} sx={{ fontSize: '0.88rem', color: 'text.primary' }}>
                    {avgRating > 0 ? avgRating.toFixed(1) : '0.0'}
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    ({totalReviewsCount})
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* Direct Action Buttons: Connect, Review, Report */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<ChatOutlinedIcon />}
                  onClick={() => setOpenChatDialog(true)}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 800,
                    py: 1.4,
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
                  }}
                >
                  Connect & Chat
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  color="primary"
                  startIcon={<RateReviewOutlinedIcon />}
                  onClick={() => setOpenReviewDialog(true)}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 750,
                    py: 1.2,
                  }}
                >
                  Leave a Review
                </Button>

                <Button
                  fullWidth
                  variant="text"
                  color="inherit"
                  startIcon={<ReportProblemOutlinedIcon sx={{ color: 'text.secondary' }} />}
                  onClick={() => setOpenReportDialog(true)}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 700,
                    color: 'text.secondary',
                    fontSize: '0.82rem',
                    '&:hover': { color: '#fb7185', bgcolor: 'rgba(251, 113, 133, 0.08)' },
                  }}
                >
                  Report Violation
                </Button>
              </Box>

              {/* Guarantee / Safe Connection Info */}
              <Box
                sx={{
                  mt: 3.5,
                  p: 2,
                  borderRadius: '12px',
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f8fafc'),
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                }}
              >
                <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 22 }} />
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                  Direct chat and messaging protected by Owjify real-time security.
                </Typography>
              </Box>
            </Card>
          </Box>
        </Box>
      </Container>

      {/* Start Chat Dialog */}
      <Dialog
        open={openChatDialog}
        onClose={() => setOpenChatDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '20px', p: 1, bgcolor: 'background.paper' },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850 }}>Connect with {ad.professionalName}</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2 }}>
            Start a direct conversation with this specialist regarding their advertisement: <strong>{ad.title}</strong>
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Introduce yourself or ask about availability, project details, and timeline..."
            value={chatMessage}
            onChange={e => setChatMessage(e.target.value)}
            disabled={isStartingChat}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenChatDialog(false)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SendIcon />}
            onClick={handleStartChat}
            disabled={isStartingChat}
            sx={{ borderRadius: '10px', fontWeight: 800, px: 3 }}
          >
            {isStartingChat ? <CircularProgress size={16} color="inherit" /> : 'Start Chat'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Write Review Dialog (Direct review without booking!) */}
      <Dialog
        open={openReviewDialog}
        onClose={() => setOpenReviewDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '20px', p: 1, bgcolor: 'background.paper' },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850 }}>Write a Review for {ad.professionalName}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          <Box>
            <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>
              Overall Rating
            </Typography>
            <Rating
              value={rating}
              onChange={(_, val) => setRating(val || 5)}
              size="large"
              sx={{ color: '#fbbf24' }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5 }}>
            <Box>
              <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: 'text.secondary', mb: 0.3 }}>
                Quality (1-5)
              </Typography>
              <Rating
                value={qualityRating}
                onChange={(_, val) => setQualityRating(val || 5)}
                size="small"
                sx={{ color: '#fbbf24' }}
              />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: 'text.secondary', mb: 0.3 }}>
                Communication
              </Typography>
              <Rating
                value={communicationRating}
                onChange={(_, val) => setCommunicationRating(val || 5)}
                size="small"
                sx={{ color: '#fbbf24' }}
              />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: 'text.secondary', mb: 0.3 }}>
                Timeliness
              </Typography>
              <Rating
                value={timelinessRating}
                onChange={(_, val) => setTimelinessRating(val || 5)}
                size="small"
                sx={{ color: '#fbbf24' }}
              />
            </Box>
          </Box>

          <Box>
            <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>
              Your Review / Comment *
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Share your experience working with or inquiring with this specialist..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              disabled={isSubmittingReview}
              size="small"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenReviewDialog(false)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitReview}
            disabled={isSubmittingReview}
            sx={{ borderRadius: '10px', fontWeight: 800, px: 3 }}
          >
            {isSubmittingReview ? <CircularProgress size={16} color="inherit" /> : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report Violation Dialog (Strictly separated from tickets) */}
      <Dialog
        open={openReportDialog}
        onClose={() => setOpenReportDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '20px', p: 1, bgcolor: 'background.paper' },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, color: '#fb7185' }}>
          Report Advertisement Violation
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
            This submits a violation report directly to platform operators for moderation. (For general customer help, please use Support Tickets).
          </Typography>

          <FormControl fullWidth size="small">
            <InputLabel>Reason for Report</InputLabel>
            <Select
              value={reportReason}
              label="Reason for Report"
              onChange={e => setReportReason(e.target.value)}
            >
              <MenuItem value="Inappropriate Content">Inappropriate or Offensive Content</MenuItem>
              <MenuItem value="Fraud or Scam">Suspected Fraud or Scam</MenuItem>
              <MenuItem value="Misleading Information">Misleading or False Information</MenuItem>
              <MenuItem value="Copyright Infringement">Copyright or Trademark Infringement</MenuItem>
              <MenuItem value="Spam">Spam or Unsolicited Promotion</MenuItem>
              <MenuItem value="Other Violation">Other Community Guidelines Violation</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Details & Evidence"
            placeholder="Please specify why this advertisement violates terms..."
            value={reportDetails}
            onChange={e => setReportDetails(e.target.value)}
            disabled={isSubmittingReport}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenReportDialog(false)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleSubmitReport}
            disabled={isSubmittingReport}
            sx={{ borderRadius: '10px', fontWeight: 800, px: 3 }}
          >
            {isSubmittingReport ? <CircularProgress size={16} color="inherit" /> : 'Submit Violation Report'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Zoom Modal */}
      <Dialog
        open={Boolean(zoomImage)}
        onClose={() => setZoomImage(null)}
        maxWidth="lg"
        PaperProps={{
          sx: {
            bgcolor: '#090e17',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            overflow: 'hidden',
          },
        }}
      >
        <Box sx={{ position: 'relative', p: 1, textAlign: 'center' }}>
          <IconButton
            onClick={() => setZoomImage(null)}
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              color: '#ffffff',
              bgcolor: 'rgba(0,0,0,0.6)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
            }}
          >
            <CloseIcon />
          </IconButton>
          {zoomImage && (
            <Box
              component="img"
              src={zoomImage}
              alt="Zoomed"
              sx={{
                maxWidth: '90vw',
                maxHeight: '85vh',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
          )}
        </Box>
      </Dialog>

      {/* Toast Feedback */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity={toastSeverity}
          sx={{ width: '100%', borderRadius: '10px' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}
export default AdvertisementDetailPage

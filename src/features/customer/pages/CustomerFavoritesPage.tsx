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
  IconButton,
  TextField,
  Typography,
  Tooltip,
  Alert,
} from '@mui/material'

import FavoriteIcon from '@mui/icons-material/Favorite'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import StarIcon from '@mui/icons-material/Star'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link, useNavigate } from 'react-router-dom'
import {
  useCustomerFavorites,
  useToggleFavorite,
  useCreateOrGetConversation,
  useCreateServiceRequest,
} from '../hooks/useCustomer'
import type { FavoriteAdvertisementDto } from '../types/customer.types'

export function CustomerFavoritesPage() {
  const navigate = useNavigate()
  const { data: favorites = [], isLoading, refetch } = useCustomerFavorites()
  const toggleFavoriteMutation = useToggleFavorite()
  const createConversationMutation = useCreateOrGetConversation()
  const createBookingMutation = useCreateServiceRequest()

  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)

  // Direct Booking Modal from Favorites
  const [bookingTarget, setBookingTarget] = useState<any | null>(null)
  const [bookingTitle, setBookingTitle] = useState('')
  const [bookingDescription, setBookingDescription] = useState('')
  const [bookingBudget, setBookingBudget] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [bookingLocation, setBookingLocation] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [bookingError, setBookingError] = useState('')

  const handleRemoveFavorite = async (adId: string) => {
    try {
      await toggleFavoriteMutation.mutateAsync(adId)
      refetch()
    } catch {
      // Handled
    }
  }

  const handleStartChat = async (ad: any) => {
    try {
      const conv = await createConversationMutation.mutateAsync({
        professionalProfileId: ad.professionalProfileId,
        advertisementId: ad.id,
        initialMessage: `Hello ${ad.professionalName}, I am interested in your service "${ad.title}" from my favorites.`,
      })
      navigate(`/dashboard/chats?conversationId=${conv.id}`)
    } catch {
      navigate('/dashboard/chats')
    }
  }

  const handleOpenBooking = (ad: any) => {
    setBookingTarget(ad)
    setBookingTitle(`Booking: ${ad.title}`)
    setBookingDescription(`I would like to book your service "${ad.title}". Please let me know your earliest availability.`)
    setBookingBudget(ad.price ? String(ad.price) : '')
    setBookingDate('')
    setBookingLocation('')
    setBookingSuccess('')
    setBookingError('')
  }

  const handleSubmitBooking = async () => {
    if (!bookingTarget) return
    if (!bookingTitle.trim()) {
      setBookingError('Please enter a booking title.')
      return
    }

    try {
      await createBookingMutation.mutateAsync({
        professionalProfileId: bookingTarget.professionalProfileId,
        advertisementId: bookingTarget.id,
        title: bookingTitle.trim(),
        description: bookingDescription.trim(),
        budget: bookingBudget ? Number(bookingBudget) : undefined,
        preferredDate: bookingDate ? new Date(bookingDate).toISOString() : undefined,
        location: bookingLocation.trim() || undefined,
      })
      setBookingSuccess('Booking request sent successfully to the specialist!')
      setTimeout(() => {
        setBookingTarget(null)
        navigate('/dashboard/requests')
      }, 1300)
    } catch (err: any) {
      setBookingError(err?.response?.data?.message || 'Failed to submit booking.')
    }
  }

  return (
    <Box>
      {/* Top Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <FavoriteIcon sx={{ color: '#fb7185', fontSize: 32 }} />
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              My Saved Favorites
            </Typography>
          </Box>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Your curated collection of bookmarked specialists and services for fast booking and inquiry.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/dashboard/requests"
            variant="outlined"
            startIcon={<AssignmentOutlinedIcon />}
            sx={{ borderRadius: '10px', fontWeight: 750, borderColor: 'divider', color: 'text.primary' }}
          >
            My Bookings
          </Button>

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
      </Box>

      {/* Favorites Grid */}
      {isLoading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={36} />
          <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '0.9rem' }}>
            Loading your saved favorites...
          </Typography>
        </Box>
      ) : favorites.length === 0 ? (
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
          <FavoriteIcon sx={{ fontSize: 56, color: '#fb7185', opacity: 0.4, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            No saved favorites yet
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', maxWidth: 440, mx: 'auto', mb: 3 }}>
            When browsing the marketplace, click the heart icon on any specialist advertisement to bookmark it here for quick inquiries and direct booking.
          </Typography>
          <Button
            component={Link}
            to="/explore"
            variant="contained"
            color="primary"
            sx={{ borderRadius: '10px', fontWeight: 750, px: 3 }}
          >
            Browse Marketplace
          </Button>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {favorites.map((fav: FavoriteAdvertisementDto) => {
            const ad = fav.advertisement
            if (!ad) return null

            const displayPhoto =
              ad.primaryImageUrl ||
              (ad.imageUrls && ad.imageUrls.length > 0 ? ad.imageUrls[0] : null) ||
              'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop'

            return (
              <Card
                key={fav.id}
                sx={{
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: 'var(--card-shadow)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                {/* Photo Header */}
                <Box
                  sx={{
                    position: 'relative',
                    height: 180,
                    bgcolor: '#090e17',
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                  onClick={() => setPreviewPhoto(displayPhoto)}
                >
                  <Box
                    component="img"
                    src={displayPhoto}
                    alt={ad.title}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.3s ease',
                      '&:hover': { transform: 'scale(1.05)' },
                    }}
                  />

                  {/* Price Tag Overlay */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      px: 1.5,
                      py: 0.6,
                      borderRadius: '8px',
                      bgcolor: 'rgba(9, 14, 23, 0.88)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#34d399',
                      fontWeight: 850,
                      fontSize: '0.86rem',
                    }}
                  >
                    ${ad.price} {ad.priceType === 1 ? '/hr' : 'Fixed'}
                  </Box>

                  {/* Category Chip */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 12,
                      left: 12,
                    }}
                  >
                    <Chip
                      label={ad.categoryName || 'Specialist Service'}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(168, 85, 247, 0.9)',
                        color: '#ffffff',
                        fontWeight: 750,
                        fontSize: '0.72rem',
                        backdropFilter: 'blur(6px)',
                      }}
                    />
                  </Box>
                </Box>

                {/* Content */}
                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography
                    fontWeight={800}
                    sx={{
                      fontSize: '0.98rem',
                      color: 'text.primary',
                      lineHeight: 1.35,
                      mb: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      height: 40,
                    }}
                  >
                    {ad.title}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: '0.8rem',
                      color: 'text.secondary',
                      lineHeight: 1.5,
                      mb: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      flex: 1,
                    }}
                  >
                    {ad.description}
                  </Typography>

                  {/* Specialist details row */}
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar
                        src={ad.professionalAvatarUrl}
                        alt={ad.professionalName}
                        sx={{ width: 30, height: 30, fontSize: '0.75rem', bgcolor: 'primary.main', fontWeight: 800 }}
                      >
                        {ad.professionalName?.charAt(0) || 'P'}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={750} sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                          {ad.professionalName}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                          Verified Specialist
                        </Typography>
                      </Box>
                    </Box>

                    {ad.professionalRating > 0 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                        <StarIcon sx={{ fontSize: 16, color: '#facc15' }} />
                        <Typography fontWeight={800} sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                          {ad.professionalRating.toFixed(1)}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Divider sx={{ borderColor: 'divider', mb: 2 }} />

                  {/* Action buttons: Inquire & Chat, Book Service, Remove */}
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<ChatOutlinedIcon />}
                      onClick={() => handleStartChat(ad)}
                      sx={{ borderRadius: '8px', fontWeight: 750, fontSize: '0.76rem' }}
                    >
                      Inquire & Chat
                    </Button>

                    <Button
                      fullWidth
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<AssignmentOutlinedIcon />}
                      onClick={() => handleOpenBooking(ad)}
                      sx={{
                        borderRadius: '8px',
                        fontWeight: 800,
                        fontSize: '0.76rem',
                        boxShadow: '0 2px 8px rgba(168, 85, 247, 0.3)',
                      }}
                    >
                      Book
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
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}

      {/* Direct Booking Modal from Favorites */}
      <Dialog
        open={Boolean(bookingTarget)}
        onClose={() => setBookingTarget(null)}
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
          Book Specialist Service
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2.5 }}>
            Booking service with <strong>{bookingTarget?.professionalName}</strong>.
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
          <Button onClick={() => setBookingTarget(null)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitBooking}
            disabled={createBookingMutation.isPending}
            sx={{ borderRadius: '10px', fontWeight: 800, px: 3 }}
          >
            {createBookingMutation.isPending ? <CircularProgress size={16} /> : 'Confirm Booking'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lightbox / Zoom Dialog for Photos */}
      <Dialog
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
        maxWidth="md"
        fullWidth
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
            onClick={() => setPreviewPhoto(null)}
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
          {previewPhoto && (
            <Box
              component="img"
              src={previewPhoto}
              alt="Preview"
              sx={{
                maxWidth: '100%',
                maxHeight: '75vh',
                objectFit: 'contain',
                borderRadius: '8px',
                display: 'block',
                mx: 'auto',
              }}
            />
          )}
        </Box>
      </Dialog>
    </Box>
  )
}

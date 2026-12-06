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
  Divider,
  IconButton,
  Typography,
  Tooltip,
} from '@mui/material'

import FavoriteIcon from '@mui/icons-material/Favorite'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import StarIcon from '@mui/icons-material/Star'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link, useNavigate } from 'react-router-dom'
import { useCustomerFavorites, useToggleFavorite } from '../hooks/useCustomer'
import type { FavoriteAdvertisementDto } from '../types/customer.types'

export function CustomerFavoritesPage() {
  const navigate = useNavigate()
  const { data: favorites = [], isLoading, refetch } = useCustomerFavorites()
  const toggleFavoriteMutation = useToggleFavorite()

  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)

  const handleRemoveFavorite = async (adId: string) => {
    try {
      await toggleFavoriteMutation.mutateAsync(adId)
      refetch()
    } catch {
      // Handled
    }
  }

  const handleStartChat = () => {
    navigate('/dashboard/chats')
  }

  return (
    <Box>
      {/* Top Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            Saved Advertisements & Services
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Your curated collection of bookmarked specialist services and proposals.
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/"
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

      {/* Favorites Grid */}
      {isLoading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={36} />
          <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '0.9rem' }}>
            Loading your saved advertisements...
          </Typography>
        </Box>
      ) : favorites.length === 0 ? (
        <Card
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <FavoriteIcon sx={{ fontSize: 56, color: '#fb7185', opacity: 0.4, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            No saved advertisements yet
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', maxWidth: 440, mx: 'auto', mb: 3 }}>
            When browsing the OWJIFY marketplace, click the heart icon on any specialist advertisement to save it here for quick reference.
          </Typography>
          <Button
            component={Link}
            to="/"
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
              '/placeholder-ad.jpg'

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
                    onError={(e: any) => {
                      e.target.src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop'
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
                        sx={{ width: 28, height: 28, fontSize: '0.75rem', bgcolor: 'primary.main', fontWeight: 800 }}
                      >
                        {ad.professionalName?.charAt(0) || 'P'}
                      </Avatar>
                      <Typography fontWeight={750} sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                        {ad.professionalName}
                      </Typography>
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

                  {/* Action buttons */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<ChatOutlinedIcon />}
                      onClick={handleStartChat}
                      sx={{ borderRadius: '8px', fontWeight: 750, fontSize: '0.78rem' }}
                    >
                      Inquire / Chat
                    </Button>

                    <Tooltip title="Remove from Saved">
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

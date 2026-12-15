import { useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardMedia,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'
import CloseIcon from '@mui/icons-material/Close'
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined'
import ZoomInOutlinedIcon from '@mui/icons-material/ZoomInOutlined'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../lib/axios'

interface AdvertisementDto {
  id: string
  professionalProfileId: string
  professionalName: string
  professionalAvatarUrl?: string
  professionalRating: number
  title: string
  slug: string
  description: string
  categoryId: string
  categoryName: string
  price: number
  priceType: any
  location?: string
  status: any
  rejectionReason?: string
  viewsCount: number
  isFeatured: boolean
  createdAt: string
  primaryImageUrl?: string
  imageUrls: string[]
}

function formatPriceType(priceType: any): string {
  const s = String(priceType).toLowerCase()
  if (priceType === 2 || s === 'hourly' || s === '2') return '/hr'
  if (priceType === 1 || s === 'fixed' || s === '1') return ' (Fixed)'
  if (priceType === 3 || s === 'startingat' || s === '3') return ' (Starting at)'
  if (priceType === 4 || s === 'negotiable' || s === '4') return ' (Negotiable)'
  return ' (Fixed)'
}

export function OperatorAdvertisementsPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<string>('PendingReview')
  const [rejectDialogAd, setRejectDialogAd] = useState<AdvertisementDto | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Lightbox / Image Zoom modal state
  const [lightboxAd, setLightboxAd] = useState<AdvertisementDto | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number>(0)

  const { data: ads = [], isLoading, refetch } = useQuery({
    queryKey: ['operatorAdvertisements', statusFilter],
    queryFn: async () => {
      const params: any = { pageSize: 50 }
      if (statusFilter !== 'All') {
        params.status = statusFilter
      }
      const res = await apiClient.get<any>('/advertisements', { params })
      const data = res.data?.data || res.data
      return Array.isArray(data) ? data : data?.items || []
    },
  })

  const changeStatusMutation = useMutation({
    mutationFn: ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) =>
      apiClient.patch(`/advertisements/${id}/status`, { status, rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operatorAdvertisements'] })
      queryClient.invalidateQueries({ queryKey: ['professionalAdvertisements'] })
    },
  })

  const handleApprove = async (ad: AdvertisementDto) => {
    try {
      await changeStatusMutation.mutateAsync({ id: ad.id, status: 'Published' })
      setToastMessage(`Advertisement "${ad.title}" has been approved and published!`)
      refetch()
    } catch {
      setToastMessage('Failed to approve advertisement.')
    }
  }

  const handleOpenReject = (ad: AdvertisementDto) => {
    setRejectDialogAd(ad)
    setRejectionReason('')
  }

  const handleConfirmReject = async () => {
    if (!rejectDialogAd) return
    if (!rejectionReason.trim()) {
      setToastMessage('Please provide a reason for rejecting this advertisement.')
      return
    }

    try {
      await changeStatusMutation.mutateAsync({
        id: rejectDialogAd.id,
        status: 'Rejected',
        rejectionReason: rejectionReason.trim(),
      })
      setToastMessage(`Advertisement rejected. The specialist will be notified of the feedback.`)
      setRejectDialogAd(null)
      refetch()
    } catch {
      setToastMessage('Failed to reject advertisement.')
    }
  }

  const handleOpenLightbox = (ad: AdvertisementDto, initialIndex = 0) => {
    setLightboxAd(ad)
    setLightboxIndex(initialIndex)
  }

  const lightboxPhotos = lightboxAd
    ? lightboxAd.imageUrls && lightboxAd.imageUrls.length > 0
      ? lightboxAd.imageUrls
      : lightboxAd.primaryImageUrl
        ? [lightboxAd.primaryImageUrl]
        : ['/logo.png']
    : []

  const handleNextPhoto = () => {
    if (lightboxPhotos.length <= 1) return
    setLightboxIndex(prev => (prev + 1) % lightboxPhotos.length)
  }

  const handlePrevPhoto = () => {
    if (lightboxPhotos.length <= 1) return
    setLightboxIndex(prev => (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length)
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 4,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              Advertisement Moderation
            </Typography>

            <Chip
              label={`${ads.length} Items`}
              size="small"
              sx={{
                bgcolor: 'rgba(168, 85, 247, 0.12)',
                color: 'primary.main',
                fontWeight: 750,
                border: '1px solid rgba(168, 85, 247, 0.3)',
              }}
            />
          </Box>

          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Review specialist service submissions. Inspect photos in full resolution, approve suitable listings or reject with constructive feedback.
          </Typography>
        </Box>

        <FormControl size="small" sx={{ minWidth: 200 }}>
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            sx={{ bgcolor: 'background.paper', borderRadius: '10px' }}
          >
            <MenuItem value="PendingReview">Pending Review (Waiting)</MenuItem>
            <MenuItem value="Published">Approved & Live</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
            <MenuItem value="All">All Advertisements</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* List / Cards */}
      {isLoading ? (
        <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress color="primary" />
        </Box>
      ) : ads.length === 0 ? (
        <Card
          sx={{
            py: 8,
            textAlign: 'center',
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <CampaignOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
          <Typography variant="h6" fontWeight={750} sx={{ color: 'text.primary', mb: 1 }}>
            No Advertisements Found
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
            No advertisements match the selected filter &quot;{statusFilter}&quot;.
          </Typography>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {ads.map((ad: AdvertisementDto) => {
            const isPending = ad.status === 'PendingReview' || ad.status === 4
            const isApproved = ad.status === 'Published' || ad.status === 1
            const isRejected = ad.status === 'Rejected' || ad.status === 5
            const photos = ad.imageUrls && ad.imageUrls.length > 0 ? ad.imageUrls : ad.primaryImageUrl ? [ad.primaryImageUrl] : []

            return (
              <Card
                key={ad.id}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: isPending ? 'rgba(251, 146, 60, 0.4)' : 'divider',
                  p: 3,
                  boxShadow: 'var(--card-shadow)',
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  gap: 3,
                }}
              >
                {/* Images Column */}
                <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
                  <Tooltip title="Click to enlarge & zoom photo" arrow>
                    <Box
                      onClick={() => handleOpenLightbox(ad, 0)}
                      sx={{
                        width: '100%',
                        height: 165,
                        borderRadius: '12px',
                        overflow: 'hidden',
                        bgcolor: 'action.hover',
                        position: 'relative',
                        cursor: 'pointer',
                        group: 'main-photo',
                        border: '1px solid',
                        borderColor: 'divider',
                        '&:hover .zoom-icon': {
                          opacity: 1,
                        },
                      }}
                    >
                      <CardMedia
                        component="img"
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        image={ad.primaryImageUrl || ad.imageUrls?.[0] || '/logo.png'}
                        alt={ad.title}
                      />

                      {/* Zoom Overlay on Hover */}
                      <Box
                        className="zoom-icon"
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          bgcolor: 'rgba(0, 0, 0, 0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          opacity: 0,
                          transition: 'opacity 0.2s ease',
                          gap: 0.8,
                        }}
                      >
                        <ZoomInOutlinedIcon />
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 750 }}>
                          Enlarge
                        </Typography>
                      </Box>

                      {photos.length > 1 && (
                        <Chip
                          label={`${photos.length} Photos`}
                          size="small"
                          sx={{
                            position: 'absolute',
                            bottom: 8,
                            left: 8,
                            bgcolor: '#090e17',
                            color: '#ffffff',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            height: 20,
                            border: '1px solid rgba(255,255,255,0.2)',
                          }}
                        />
                      )}
                    </Box>
                  </Tooltip>

                  {/* Multiple image gallery thumbnails */}
                  {photos.length > 1 && (
                    <Box sx={{ display: 'flex', gap: 0.8, mt: 1.2, overflowX: 'auto', pb: 0.5 }}>
                      {photos.map((img, i) => (
                        <Tooltip key={`${img}-${i}`} title={`View Photo ${i + 1}`} arrow>
                          <Box
                            onClick={() => handleOpenLightbox(ad, i)}
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: '8px',
                              overflow: 'hidden',
                              flexShrink: 0,
                              cursor: 'pointer',
                              border: '1.5px solid',
                              borderColor: 'divider',
                              transition: 'transform 0.15s ease, border-color 0.15s ease',
                              '&:hover': {
                                transform: 'scale(1.08)',
                                borderColor: 'primary.main',
                              },
                            }}
                          >
                            <img
                              src={img}
                              alt={`Photo ${i + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          </Box>
                        </Tooltip>
                      ))}
                    </Box>
                  )}
                </Box>

                {/* Info & Details */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Chip
                          label={ad.categoryName || 'General'}
                          size="small"
                          sx={{ fontSize: '0.72rem', fontWeight: 750, bgcolor: 'action.hover' }}
                        />
                        {isPending && (
                          <Chip
                            icon={<HourglassEmptyOutlinedIcon sx={{ fontSize: '14px !important', color: '#fb923c' }} />}
                            label="Pending Support Review"
                            size="small"
                            sx={{ bgcolor: '#090e17', color: '#fb923c', fontWeight: 800, border: '1.5px solid #f97316' }}
                          />
                        )}
                        {isApproved && (
                          <Chip
                            icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important', color: '#34d399' }} />}
                            label="Published & Live"
                            size="small"
                            sx={{ bgcolor: '#090e17', color: '#34d399', fontWeight: 800, border: '1.5px solid #10b981' }}
                          />
                        )}
                        {isRejected && (
                          <Chip
                            icon={<ErrorOutlineIcon sx={{ fontSize: '14px !important', color: '#fb7185' }} />}
                            label="Rejected"
                            size="small"
                            sx={{ bgcolor: '#090e17', color: '#fb7185', fontWeight: 800, border: '1.5px solid #f43f5e' }}
                          />
                        )}
                      </Box>

                      <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', fontSize: '1.1rem' }}>
                        {ad.title}
                      </Typography>
                    </Box>

                    <Typography sx={{ fontWeight: 850, fontSize: '1.1rem', color: 'primary.main' }}>
                      ${ad.price}
                      <span style={{ fontSize: '0.74rem', color: 'gray', fontWeight: 500 }}>
                        {formatPriceType(ad.priceType)}
                      </span>
                    </Typography>
                  </Box>

                  <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6, mb: 2 }}>
                    {ad.description}
                  </Typography>

                  {/* Specialist info */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Avatar
                      src={ad.professionalAvatarUrl}
                      alt={ad.professionalName}
                      sx={{ width: 28, height: 28, fontSize: '0.75rem', bgcolor: 'primary.main' }}
                    >
                      {ad.professionalName?.charAt(0) || 'P'}
                    </Avatar>
                    <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                      Submitted by <strong>{ad.professionalName || 'Specialist'}</strong>
                      {ad.location ? ` • ${ad.location}` : ''}
                    </Typography>
                  </Box>

                  {/* Rejection notice if present */}
                  {isRejected && ad.rejectionReason && (
                    <Box
                      sx={{
                        mb: 2,
                        p: 1.5,
                        borderRadius: '10px',
                        bgcolor: 'rgba(251, 113, 133, 0.1)',
                        border: '1px solid rgba(251, 113, 133, 0.25)',
                      }}
                    >
                      <Typography sx={{ fontSize: '0.76rem', fontWeight: 800, color: '#fb7185', mb: 0.3 }}>
                        Recorded Rejection Reason:
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                        {ad.rejectionReason}
                      </Typography>
                    </Box>
                  )}

                  <Divider sx={{ mb: 2, borderColor: 'divider', mt: 'auto' }} />

                  {/* Moderation Actions */}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<ThumbDownOutlinedIcon />}
                      onClick={() => handleOpenReject(ad)}
                      disabled={changeStatusMutation.isPending}
                      sx={{ fontWeight: 750, borderRadius: '8px' }}
                    >
                      Reject Submission
                    </Button>

                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<ThumbUpOutlinedIcon />}
                      onClick={() => handleApprove(ad)}
                      disabled={changeStatusMutation.isPending || isApproved}
                      sx={{
                        fontWeight: 800,
                        borderRadius: '8px',
                        bgcolor: '#34d399',
                        color: '#0f172a',
                        '&:hover': { bgcolor: '#10b981' },
                      }}
                    >
                      {isApproved ? 'Already Approved' : 'Approve & Publish'}
                    </Button>
                  </Box>
                </Box>
              </Card>
            )
          })}
        </Box>
      )}

      {/* Full-Size Photo Viewer / Lightbox Modal */}
      <Dialog
        open={!!lightboxAd}
        onClose={() => setLightboxAd(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#090e17',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#ffffff',
            py: 1.5,
            px: 2.5,
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#ffffff' }}>
              {lightboxAd?.title}
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Photo {lightboxIndex + 1} of {lightboxPhotos.length} • Submitted by {lightboxAd?.professionalName}
            </Typography>
          </Box>

          <IconButton onClick={() => setLightboxAd(null)} sx={{ color: '#ffffff' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            p: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '65vh',
            bgcolor: '#04070d',
            position: 'relative',
          }}
        >
          {/* Main Large Image */}
          {lightboxPhotos[lightboxIndex] && (
            <Box
              component="img"
              src={lightboxPhotos[lightboxIndex]}
              alt={`Photo ${lightboxIndex + 1}`}
              sx={{
                maxWidth: '100%',
                maxHeight: '75vh',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          )}

          {/* Previous / Next Arrow Controls */}
          {lightboxPhotos.length > 1 && (
            <>
              <IconButton
                onClick={handlePrevPhoto}
                sx={{
                  position: 'absolute',
                  left: 16,
                  bgcolor: 'rgba(0, 0, 0, 0.65)',
                  color: '#ffffff',
                  p: 1.2,
                  backdropFilter: 'blur(4px)',
                  '&:hover': { bgcolor: 'primary.main' },
                }}
              >
                <NavigateBeforeIcon sx={{ fontSize: 32 }} />
              </IconButton>

              <IconButton
                onClick={handleNextPhoto}
                sx={{
                  position: 'absolute',
                  right: 16,
                  bgcolor: 'rgba(0, 0, 0, 0.65)',
                  color: '#ffffff',
                  p: 1.2,
                  backdropFilter: 'blur(4px)',
                  '&:hover': { bgcolor: 'primary.main' },
                }}
              >
                <NavigateNextIcon sx={{ fontSize: 32 }} />
              </IconButton>
            </>
          )}
        </DialogContent>

        {/* Thumbnail Selector Strip if multiple */}
        {lightboxPhotos.length > 1 && (
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              p: 2,
              justifyContent: 'center',
              bgcolor: '#090e17',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              overflowX: 'auto',
            }}
          >
            {lightboxPhotos.map((url, idx) => (
              <Box
                key={`${url}-${idx}`}
                onClick={() => setLightboxIndex(idx)}
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: idx === lightboxIndex ? 'primary.main' : 'rgba(255, 255, 255, 0.2)',
                  opacity: idx === lightboxIndex ? 1 : 0.6,
                  transition: 'all 0.2s ease',
                  '&:hover': { opacity: 1, borderColor: 'primary.main' },
                }}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </Box>
            ))}
          </Box>
        )}
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog
        open={!!rejectDialogAd}
        onClose={() => setRejectDialogAd(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={850}>
            Reject Advertisement Submission
          </Typography>
          <IconButton onClick={() => setRejectDialogAd(null)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary' }}>
            Provide constructive feedback to <strong>{rejectDialogAd?.professionalName}</strong> explaining why this listing could not be approved and what needs correction.
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="e.g. Please clarify your service pricing scope and provide a high-resolution, unwatermarked showcase image."
            value={rejectionReason}
            onChange={e => setRejectionReason(e.target.value)}
            required
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setRejectDialogAd(null)} sx={{ color: 'text.secondary', fontWeight: 700 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmReject}
            disabled={changeStatusMutation.isPending || !rejectionReason.trim()}
            sx={{ fontWeight: 800, borderRadius: '10px', px: 3 }}
          >
            {changeStatusMutation.isPending ? 'Rejecting...' : 'Confirm Rejection'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={!!toastMessage}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity={toastMessage?.includes('Failed') ? 'error' : 'success'}
          sx={{ width: '100%', borderRadius: '10px' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

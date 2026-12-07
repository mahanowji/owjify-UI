import { useState, useEffect } from 'react'
import {
  Avatar,
  Box,
  CircularProgress,
  Rating,
  Typography,
  Chip,
} from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import ReplyIcon from '@mui/icons-material/Reply'
import { marketplaceApi } from '../api/marketplaceApi'

interface AdvertisementReviewsListProps {
  advertisementId: string
  professionalProfileId?: string
}

export function AdvertisementReviewsList({
  advertisementId,
  professionalProfileId,
}: AdvertisementReviewsListProps) {
  const [reviews, setReviews] = useState<any[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function fetchReviews() {
      setIsLoading(true)
      try {
        // First try advertisement reviews
        const res = await marketplaceApi.getAdvertisementReviews(advertisementId)
        const items = res.data?.data?.items || (res.data as any)?.items || []
        const total = res.data?.data?.totalCount ?? (res.data as any)?.totalCount ?? items.length

        if (isMounted) {
          if (items.length > 0 || !professionalProfileId) {
            setReviews(items)
            setTotalCount(total)
          } else {
            // Fallback to professional profile reviews
            const proRes = await marketplaceApi.getProfessionalReviews(professionalProfileId)
            const proItems = proRes.data?.data?.items || (proRes.data as any)?.items || []
            const proTotal = proRes.data?.data?.totalCount ?? (proRes.data as any)?.totalCount ?? proItems.length
            setReviews(proItems)
            setTotalCount(proTotal)
          }
        }
      } catch {
        // Fallback to professional profile reviews if ad reviews route was missing
        if (professionalProfileId && isMounted) {
          try {
            const proRes = await marketplaceApi.getProfessionalReviews(professionalProfileId)
            const proItems = proRes.data?.data?.items || (proRes.data as any)?.items || []
            const proTotal = proRes.data?.data?.totalCount ?? (proRes.data as any)?.totalCount ?? proItems.length
            setReviews(proItems)
            setTotalCount(proTotal)
          } catch {
            if (isMounted) setReviews([])
          }
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    if (advertisementId) {
      fetchReviews()
    }

    return () => {
      isMounted = false
    }
  }, [advertisementId, professionalProfileId])

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <RateReviewOutlinedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
          <Typography fontWeight={800} sx={{ fontSize: '0.98rem', color: 'text.primary' }}>
            Client Reviews & Ratings
          </Typography>
          <Chip
            label={`${totalCount} Verified ${totalCount === 1 ? 'Review' : 'Reviews'}`}
            size="small"
            sx={{
              fontWeight: 750,
              fontSize: '0.72rem',
              bgcolor: 'action.hover',
              color: 'text.secondary',
            }}
          />
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <CircularProgress size={24} />
          <Typography sx={{ mt: 1, fontSize: '0.78rem', color: 'text.secondary' }}>
            Loading reviews...
          </Typography>
        </Box>
      ) : reviews.length === 0 ? (
        <Box
          sx={{
            p: 2.5,
            textAlign: 'center',
            borderRadius: '12px',
            bgcolor: 'action.hover',
            border: '1px dashed',
            borderColor: 'divider',
          }}
        >
          <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
            No client reviews posted yet. Be the first to collaborate with this specialist!
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1.8,
            maxHeight: 250,
            overflowY: 'auto',
            pr: 1,
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-thumb': {
              bgcolor: 'rgba(168, 85, 247, 0.4)',
              borderRadius: '6px',
            },
          }}
        >
          {reviews.map((rev: any) => (
            <Box
              key={rev.id}
              sx={{
                p: 2,
                borderRadius: '12px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'action.hover',
              }}
            >
              {/* Reviewer Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <Avatar
                    src={rev.customerAvatarUrl}
                    alt={rev.customerName}
                    sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontWeight: 800, fontSize: '0.85rem' }}
                  >
                    {rev.customerName?.charAt(0) || 'C'}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={750} sx={{ fontSize: '0.86rem', color: 'text.primary' }}>
                      {rev.customerName || 'Verified Client'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating
                    value={rev.rating}
                    readOnly
                    size="small"
                    emptyIcon={<StarIcon style={{ opacity: 0.2 }} fontSize="inherit" />}
                  />
                  <Typography fontWeight={800} sx={{ fontSize: '0.82rem', color: '#facc15', ml: 0.5 }}>
                    {rev.rating}.0
                  </Typography>
                </Box>
              </Box>

              {/* Detailed Sub Ratings */}
              {(rev.qualityRating || rev.communicationRating || rev.timelinessRating) && (
                <Box sx={{ display: 'flex', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                  {rev.qualityRating && (
                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                      Quality: <strong>{rev.qualityRating}/5</strong>
                    </Typography>
                  )}
                  {rev.communicationRating && (
                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                      Communication: <strong>{rev.communicationRating}/5</strong>
                    </Typography>
                  )}
                  {rev.timelinessRating && (
                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                      Timeliness: <strong>{rev.timelinessRating}/5</strong>
                    </Typography>
                  )}
                </Box>
              )}

              {/* Review Comment */}
              <Typography sx={{ fontSize: '0.84rem', color: 'text.primary', lineHeight: 1.5 }}>
                {rev.comment}
              </Typography>

              {/* Specialist Response / Reply */}
              {rev.reply && (
                <Box
                  sx={{
                    mt: 1.5,
                    p: 1.5,
                    borderRadius: '8px',
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    ml: { xs: 1, sm: 2 },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.5 }}>
                    <ReplyIcon sx={{ fontSize: 16, color: 'primary.main', transform: 'scaleX(-1)' }} />
                    <Typography fontWeight={750} sx={{ fontSize: '0.78rem', color: 'primary.main' }}>
                      Response from {rev.reply.professionalName || 'Specialist'}:
                    </Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', ml: 'auto' }}>
                      {new Date(rev.reply.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.4 }}>
                    {rev.reply.content}
                  </Typography>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}

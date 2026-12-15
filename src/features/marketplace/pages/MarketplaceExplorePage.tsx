import { useState, useEffect } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField,
  Typography,
  Rating,
  Alert,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tooltip,
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import FavoriteIcon from '@mui/icons-material/Favorite'
import CloseIcon from '@mui/icons-material/Close'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ClearIcon from '@mui/icons-material/Clear'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'
import { marketplaceApi, type MarketplaceFilterParams } from '../api/marketplaceApi'
import { AdvertisementReviewsList } from '../components/AdvertisementReviewsList'
import { customerApi } from '../../customer/api/customerApi'
import { useCustomerFavorites, useToggleFavorite } from '../../customer/hooks/useCustomer'
import type { AdvertisementDto, AdvertisementDetailDto, CategoryDto } from '../../professional/types/professional.types'

function OwjifyLogo() {
  return (
    <img
      src="/logo.png"
      alt="OWJIFY logo"
      width="38"
      height="38"
      style={{ objectFit: 'contain', display: 'block' }}
    />
  )
}

function formatPriceType(priceType: any): string {
  const s = String(priceType).toLowerCase()
  if (priceType === 2 || s === 'hourly' || s === '2') return '/hr'
  if (priceType === 1 || s === 'fixed' || s === '1') return 'Fixed'
  if (priceType === 3 || s === 'startingat' || s === '3') return 'Starting at'
  if (priceType === 4 || s === 'negotiable' || s === '4') return 'Negotiable'
  return 'Fixed'
}

const DEFAULT_AD_PLACEHOLDER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%230f172a"/><rect x="230" y="130" width="140" height="100" rx="12" fill="none" stroke="%23334155" stroke-width="4"/><circle cx="270" cy="165" r="14" fill="%23334155"/><path d="M240 215 L285 175 L325 205 L355 185" fill="none" stroke="%23334155" stroke-width="4"/><text x="300" y="270" font-family="system-ui,sans-serif" font-size="16" fill="%2364748b" text-anchor="middle" font-weight="700">No Image Uploaded</text></svg>'

export function MarketplaceExplorePage() {
  const { isAuthenticated, role, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Read URL query params
  const initialQuery = searchParams.get('query') || ''
  const initialCategory = searchParams.get('categoryId') || ''
  const initialPriceType = searchParams.get('priceType') || 'all'
  const initialSortBy = (searchParams.get('sortBy') as any) || 'newest'
  const initialPage = Number(searchParams.get('page')) || 1

  // Filter State
  const [searchTerm, setSearchTerm] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedPriceType, setSelectedPriceType] = useState<string>(initialPriceType)
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>(initialSortBy)
  const [page, setPage] = useState<number>(initialPage)

  // Data State
  const [ads, setAds] = useState<AdvertisementDto[]>([])
  const [totalCount, setTotalCount] = useState<number>(0)
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Selected Ad for Detail / Inquire Modal
  const [selectedAd, setSelectedAd] = useState<AdvertisementDetailDto | null>(null)
  const [selectedAdImage, setSelectedAdImage] = useState<string | null>(null)

  // Lightbox Zoom state
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null)

  // Favorites
  const { data: userFavorites = [], refetch: refetchFavorites } = useCustomerFavorites()
  const toggleFavoriteMutation = useToggleFavorite()
  const favoriteIds = new Set(userFavorites.map((f: any) => f.advertisementId || f.advertisement?.id))

  const pageSize = 9

  // Fetch Categories on mount
  useEffect(() => {
    marketplaceApi.getCategories().then(res => {
      setCategories(res.data?.data || res.data || [])
    }).catch(() => {})
  }, [])

  // Sync state to URL and fetch ads
  const fetchAdvertisements = async () => {
    setIsLoading(true)
    try {
      const params: MarketplaceFilterParams = {
        searchTerm: searchTerm.trim() || undefined,
        categoryId: selectedCategory || undefined,
        sortBy,
        pageNumber: page,
        pageSize,
        status: 1, // Only Approved / Published ads
      }

      if (selectedPriceType === 'fixed') params.priceType = 1
      if (selectedPriceType === 'hourly') params.priceType = 2
      if (selectedPriceType === 'startingat') params.priceType = 3
      if (selectedPriceType === 'negotiable') params.priceType = 4

      const res = await marketplaceApi.getAdvertisements(params)
      const data = res.data?.data || res.data
      setAds((data as any)?.items || [])
      setTotalCount((data as any)?.totalCount || ((data as any)?.items || []).length)
    } catch {
      setAds([])
      setTotalCount(0)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Update searchParams in URL
    const newParams: Record<string, string> = {}
    if (searchTerm.trim()) newParams.query = searchTerm.trim()
    if (selectedCategory) newParams.categoryId = selectedCategory
    if (selectedPriceType !== 'all') newParams.priceType = selectedPriceType
    if (sortBy !== 'newest') newParams.sortBy = sortBy
    if (page > 1) newParams.page = page.toString()
    setSearchParams(newParams, { replace: true })

    fetchAdvertisements()
  }, [searchTerm, selectedCategory, selectedPriceType, sortBy, page])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchAdvertisements()
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setSelectedPriceType('all')
    setSortBy('newest')
    setPage(1)
  }

  const handleOpenAdDetail = async (adId: string) => {
    try {
      const res = await marketplaceApi.getAdvertisementById(adId)
      const data = res.data?.data || res.data
      setSelectedAd(data)
      const mainImg = data.primaryImageUrl || (data.imageUrls && data.imageUrls[0]) || null
      setSelectedAdImage(mainImg)
    } catch {
      // Handled
    }
  }

  const handleToggleFavorite = async (adId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      await toggleFavoriteMutation.mutateAsync(adId)
      refetchFavorites()
    } catch {
      // Handled
    }
  }

  // Inquire & Chat State
  const [inquiryAd, setInquiryAd] = useState<AdvertisementDetailDto | null>(null)
  const [inquiryMessage, setInquiryMessage] = useState('')
  const [isInquiryStarting, setIsInquiryStarting] = useState(false)
  const [inquiryError, setInquiryError] = useState('')

  const handleInquireAndChat = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (selectedAd) {
      setInquiryAd(selectedAd)
      setInquiryMessage(`Hello ${selectedAd.professionalName}, I am interested in your service "${selectedAd.title}" and would like to discuss working together.`)
      setInquiryError('')
    }
  }

  const handleConfirmStartChat = async () => {
    if (!inquiryAd) return
    setIsInquiryStarting(true)
    setInquiryError('')
    try {
      const res = await customerApi.createOrGetConversation({
        professionalProfileId: inquiryAd.professionalProfileId,
        advertisementId: inquiryAd.id,
        recipientUserId: (inquiryAd as any).professionalUserId || inquiryAd.professionalProfileId,
        initialMessage: inquiryMessage.trim(),
      })
      const convId = res.data?.data?.id || (res.data as any)?.id
      if (convId) {
        navigate(`/dashboard/chats?conversationId=${convId}`)
      } else {
        navigate('/dashboard/chats')
      }
    } catch (err: any) {
      setInquiryError(err?.response?.data?.message || 'Failed to start conversation. Please try again.')
      setIsInquiryStarting(false)
    }
  }

  const handleDirectChatOnCard = async (ad: AdvertisementDto, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      const res = await customerApi.createOrGetConversation({
        professionalProfileId: ad.professionalProfileId,
        advertisementId: ad.id,
        recipientUserId: (ad as any).professionalUserId || ad.professionalProfileId,
        initialMessage: `Hello ${ad.professionalName}, I am contacting you directly regarding your service "${ad.title}".`,
      })
      const convId = res.data?.data?.id || (res.data as any)?.id
      if (convId) {
        navigate(`/dashboard/chats?conversationId=${convId}`)
      } else {
        navigate('/dashboard/chats')
      }
    } catch {
      navigate('/dashboard/chats')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary', transition: 'background-color 0.2s ease, color 0.2s ease', pt: { xs: '72px', md: '78px' } }}>
      {/* Fixed Header / Navbar - Never scrolls */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          zIndex: 1200,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(9, 14, 23, 0.95)' : 'rgba(255, 255, 255, 0.95)'),
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 1.8,
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
                <OwjifyLogo />
                <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '0.12em', color: 'text.primary' }}>
                  OWJIFY
                </Typography>
              </Link>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Button
                component={Link}
                to="/"
                variant="text"
                size="small"
                startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.84rem' }}
              >
                Back to Home
              </Button>

              <ThemeToggleButton size="small" />

              {isAuthenticated ? (
                <>
                  {role === 'Customer' && (
                    <Button
                      component={Link}
                      to="/dashboard"
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<DashboardOutlinedIcon />}
                      sx={{ borderRadius: '10px', fontWeight: 750, px: 2 }}
                    >
                      Client Portal
                    </Button>
                  )}

                  {role === 'Professional' && (
                    <Button
                      component={Link}
                      to="/pro"
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<WorkspacePremiumOutlinedIcon />}
                      sx={{ borderRadius: '10px', fontWeight: 750, px: 2 }}
                    >
                      Specialist Studio
                    </Button>
                  )}

                  {role === 'Operator' && (
                    <Button
                      component={Link}
                      to="/operator"
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<SupportAgentOutlinedIcon />}
                      sx={{ borderRadius: '10px', fontWeight: 750, px: 2 }}
                    >
                      Operator Desk
                    </Button>
                  )}

                  {role === 'Admin' && (
                    <Button
                      component={Link}
                      to="/admin"
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<AdminPanelSettingsOutlinedIcon />}
                      sx={{ borderRadius: '10px', fontWeight: 750, px: 2 }}
                    >
                      Admin Console
                    </Button>
                  )}

                  <IconButton
                    size="small"
                    onClick={handleLogout}
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '8px',
                      color: '#fb7185',
                      p: 0.8,
                    }}
                  >
                    <LogoutOutlinedIcon fontSize="small" />
                  </IconButton>
                </>
              ) : (
                <>
                  <Button
                    component={Link}
                    to="/login"
                    variant="outlined"
                    size="small"
                    sx={{
                      borderRadius: '10px',
                      borderColor: 'divider',
                      color: 'text.primary',
                      fontWeight: 700,
                      px: 2,
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    component={Link}
                    to="/register"
                    variant="contained"
                    color="primary"
                    size="small"
                    sx={{
                      borderRadius: '10px',
                      fontWeight: 750,
                      px: 2.2,
                    }}
                  >
                    Join Free
                  </Button>
                </>
              )}
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* Main Explore Content */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Header Breadcrumb / Title */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Link to="/" style={{ color: 'var(--accent-purple)', textDecoration: 'none', fontSize: '0.84rem', fontWeight: 700 }}>
              Home
            </Link>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>/</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem', fontWeight: 700 }}>
              Marketplace Search
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h3" fontWeight={900} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
                Explore Specialist Services
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.94rem', mt: 0.5 }}>
                Browse operator-verified specialist advertisements, check portfolios, and inquire directly.
              </Typography>
            </Box>

            <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', fontWeight: 700 }}>
              Showing {ads.length} of {totalCount} verified listings
            </Typography>
          </Box>
        </Box>

        {/* Filter and Search Bar Card */}
        <Card
          sx={{
            p: 2.5,
            mb: 5,
            borderRadius: '18px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '2fr 1.2fr 1fr 1fr auto',
              },
              gap: 1.5,
              alignItems: 'center',
            }}
          >
            {/* Search Input */}
            <TextField
              size="small"
              placeholder="Search keyword (e.g. React, UI/UX, SEO...)"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}>
                      <ClearIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  fontSize: '0.88rem',
                },
              }}
            />

            {/* Category Dropdown */}
            <Select
              size="small"
              value={selectedCategory}
              onChange={e => {
                setSelectedCategory(e.target.value)
                setPage(1)
              }}
              displayEmpty
              sx={{
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: 650,
              }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((c: CategoryDto) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>

            {/* Price Type */}
            <Select
              size="small"
              value={selectedPriceType}
              onChange={e => {
                setSelectedPriceType(e.target.value)
                setPage(1)
              }}
              sx={{
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: 650,
              }}
            >
              <MenuItem value="all">Any Price</MenuItem>
              <MenuItem value="fixed">Fixed Price</MenuItem>
              <MenuItem value="hourly">Hourly Rate</MenuItem>
            </Select>

            {/* Sort by */}
            <Select
              size="small"
              value={sortBy}
              onChange={e => {
                setSortBy(e.target.value as any)
                setPage(1)
              }}
              sx={{
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: 650,
              }}
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="price_asc">Price: Low to High</MenuItem>
              <MenuItem value="price_desc">Price: High to Low</MenuItem>
              <MenuItem value="rating">Top Rated</MenuItem>
            </Select>

            {/* Reset / Search Actions */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{
                  borderRadius: '12px',
                  fontWeight: 800,
                  px: 2.5,
                  py: 1,
                  boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
                }}
              >
                Search
              </Button>

              {(searchTerm || selectedCategory || selectedPriceType !== 'all' || sortBy !== 'newest') && (
                <Button
                  variant="outlined"
                  onClick={handleResetFilters}
                  sx={{
                    borderRadius: '12px',
                    borderColor: 'divider',
                    color: 'text.secondary',
                    fontWeight: 700,
                    px: 1.8,
                  }}
                >
                  Clear
                </Button>
              )}
            </Box>
          </Box>
        </Card>

        {/* Advertisements Grid */}
        {isLoading ? (
          <Box sx={{ p: 10, textAlign: 'center' }}>
            <CircularProgress size={40} />
            <Typography sx={{ mt: 2, color: 'text.secondary' }}>
              Searching marketplace listings...
            </Typography>
          </Box>
        ) : ads.length === 0 ? (
          <Card
            sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <StorefrontOutlinedIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.35, mb: 2 }} />
            <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', mb: 1 }}>
              No advertisements matched your criteria
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', maxWidth: 480, mx: 'auto', mb: 3 }}>
              Try searching with a broader keyword, clearing the category filter, or resetting the price filter.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={handleResetFilters}
              sx={{ borderRadius: '10px', fontWeight: 750, px: 3 }}
            >
              Reset All Filters
            </Button>
          </Card>
        ) : (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                gap: 3.5,
                mb: 6,
              }}
            >
              {ads.map((ad: AdvertisementDto) => {
                const isFavorited = favoriteIds.has(ad.id)
                const displayPhoto =
                  ad.primaryImageUrl ||
                  (ad.imageUrls && ad.imageUrls.length > 0 ? ad.imageUrls[0] : null) ||
                  DEFAULT_AD_PLACEHOLDER

                return (
                  <Card
                    key={ad.id}
                    onClick={() => handleOpenAdDetail(ad.id)}
                    onDoubleClick={() => navigate(`/ad/${ad.id}`)}
                    sx={{
                      borderRadius: '18px',
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      boxShadow: 'var(--card-shadow)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s ease, border-color 0.2s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        transform: 'translateY(-3px)',
                      },
                    }}
                  >
                    {/* Image Header with Price & Favorite Tag */}
                    <Box sx={{ position: 'relative', height: 210, bgcolor: '#090e17', overflow: 'hidden' }}>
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
                          e.currentTarget.onerror = null
                          e.currentTarget.src = DEFAULT_AD_PLACEHOLDER
                        }}
                      />

                      {/* Solid Price Badge - Opaque Dark Background */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          px: 1.6,
                          py: 0.6,
                          borderRadius: '8px',
                          bgcolor: '#090e17',
                          border: '1.5px solid rgba(52, 211, 153, 0.45)',
                          color: '#34d399',
                          fontWeight: 850,
                          fontSize: '0.88rem',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                        }}
                      >
                        ${ad.price} {formatPriceType(ad.priceType)}
                      </Box>

                      {/* Favorite Button */}
                      <IconButton
                        size="small"
                        onClick={e => handleToggleFavorite(ad.id, e)}
                        sx={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          bgcolor: 'rgba(9, 14, 23, 0.85)',
                          color: isFavorited ? '#fb7185' : '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          '&:hover': { bgcolor: 'rgba(9, 14, 23, 1)' },
                        }}
                      >
                        {isFavorited ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                      </IconButton>

                      {/* Category Chip */}
                      <Box sx={{ position: 'absolute', bottom: 12, left: 12 }}>
                        <Chip
                          label={ad.categoryName || 'Specialist'}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(168, 85, 247, 0.95)',
                            color: '#ffffff',
                            fontWeight: 750,
                            fontSize: '0.72rem',
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Card Content */}
                    <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography
                        fontWeight={800}
                        sx={{
                          fontSize: '1rem',
                          color: 'text.primary',
                          lineHeight: 1.35,
                          mb: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          height: 42,
                        }}
                      >
                        {ad.title}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: '0.82rem',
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

                      <Divider sx={{ borderColor: 'divider', mb: 2 }} />

                      {/* Specialist Info Row with Verified Specialist Logo */}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar
                            src={ad.professionalAvatarUrl}
                            alt={ad.professionalName}
                            sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontWeight: 800, fontSize: '0.8rem' }}
                          >
                            {ad.professionalName?.charAt(0) || 'P'}
                          </Avatar>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <Typography fontWeight={750} sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                              {ad.professionalName}
                            </Typography>
                            {Boolean((ad as any).isProfessionalVerified || (ad as any).verificationStatus === 2 || (ad as any).verificationStatus === 'Verified') && (
                              <Tooltip title="Verified Marketplace Specialist" arrow>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#38bdf8' }} />
                              </Tooltip>
                            )}
                          </Box>
                        </Box>

                        {Boolean(ad.totalReviews && ad.totalReviews > 0) ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <Rating
                              value={Number(ad.rating || 0)}
                              precision={0.1}
                              readOnly
                              size="small"
                              sx={{ color: '#fbbf24', fontSize: '0.92rem' }}
                            />
                            <Typography fontWeight={800} sx={{ fontSize: '0.82rem', color: 'text.primary' }}>
                              {Number(ad.rating || 0).toFixed(1)}
                            </Typography>
                            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                              ({ad.totalReviews})
                            </Typography>
                          </Box>
                        ) : (
                          <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary', fontWeight: 600, fontStyle: 'italic' }}>
                            No reviews yet
                          </Typography>
                        )}
                      </Box>

                      {/* Action Buttons: Direct Chat on Card & View Details */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
                        <Button
                          fullWidth
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<ChatOutlinedIcon />}
                          onClick={e => handleDirectChatOnCard(ad, e)}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 750,
                            fontSize: '0.8rem',
                            py: 0.8,
                            boxShadow: '0 2px 8px rgba(168, 85, 247, 0.35)',
                          }}
                        >
                          Chat Now
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={e => {
                            e.stopPropagation()
                            navigate(`/ad/${ad.id}`)
                          }}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 750,
                            fontSize: '0.78rem',
                            borderColor: 'divider',
                            color: 'text.secondary',
                            px: 1.8,
                            '&:hover': {
                              borderColor: 'primary.main',
                              color: 'primary.main',
                            },
                          }}
                        >
                          Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                )
              })}
            </Box>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Container>

      {/* Advertisement Detail Modal with Photos & Direct Inquire Action */}
      <Dialog
        open={Boolean(selectedAd)}
        onClose={() => setSelectedAd(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            bgcolor: 'background.paper',
            overflow: 'hidden',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {selectedAd && (
          <>
            {/* Header */}
            <Box sx={{ p: 2.5, pb: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>
                    {selectedAd.title}
                  </Typography>
                  <Chip
                    label={selectedAd.categoryName || 'Service'}
                    size="small"
                    sx={{ bgcolor: 'rgba(168, 85, 247, 0.15)', color: 'primary.main', fontWeight: 800 }}
                  />
                </Box>
                <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                  Offered by <strong>{selectedAd.professionalName}</strong>
                </Typography>
              </Box>

              <IconButton onClick={() => setSelectedAd(null)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>

            {/* Scrollable Content Body */}
            <Box
              sx={{
                p: { xs: 2, md: 3 },
                overflowY: 'auto',
                flex: 1,
                '&::-webkit-scrollbar': { width: '6px' },
                '&::-webkit-scrollbar-thumb': {
                  bgcolor: 'rgba(168, 85, 247, 0.4)',
                  borderRadius: '6px',
                },
              }}
            >
              {/* Photos Gallery */}
              {selectedAd.images && selectedAd.images.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Box
                    sx={{
                      position: 'relative',
                      height: 320,
                      borderRadius: '14px',
                      overflow: 'hidden',
                      bgcolor: '#090e17',
                      cursor: 'pointer',
                      mb: 1.5,
                    }}
                    onClick={() => setZoomPhoto(selectedAdImage)}
                  >
                    <Box
                      component="img"
                      src={selectedAdImage || (selectedAd.images && selectedAd.images[0]?.imageUrl) || DEFAULT_AD_PLACEHOLDER}
                      alt={selectedAd.title}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                      onError={(e: any) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = DEFAULT_AD_PLACEHOLDER
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        px: 2,
                        py: 0.8,
                        borderRadius: '8px',
                        bgcolor: '#090e17',
                        border: '1.5px solid rgba(52, 211, 153, 0.4)',
                        color: '#34d399',
                        fontWeight: 850,
                        fontSize: '1rem',
                      }}
                    >
                      ${selectedAd.price} {formatPriceType(selectedAd.priceType)}
                    </Box>
                  </Box>

                  {/* Thumbnails */}
                  {selectedAd.images.length > 1 && (
                    <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1 }}>
                      {selectedAd.images.map((img: any) => (
                        <Box
                          key={img.id}
                          component="img"
                          src={img.imageUrl}
                          alt="thumbnail"
                          onClick={() => setSelectedAdImage(img.imageUrl)}
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: '8px',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: '2px solid',
                            borderColor: selectedAdImage === img.imageUrl ? 'primary.main' : 'divider',
                            transition: 'border-color 0.15s ease',
                          }}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              )}

              {/* Description */}
              <Typography sx={{ fontSize: '0.92rem', color: 'text.secondary', lineHeight: 1.7, mb: 3, whiteSpace: 'pre-wrap' }}>
                {selectedAd.description}
              </Typography>

              {/* Skills & Meta */}
              {selectedAd.skillDetails && selectedAd.skillDetails.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography fontWeight={750} sx={{ fontSize: '0.84rem', color: 'text.primary', mb: 1 }}>
                    Required Technologies & Skills:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {selectedAd.skillDetails.map((s: any) => (
                      <Chip
                        key={s.skillId}
                        label={s.skillName}
                        size="small"
                        sx={{ bgcolor: 'action.hover', fontWeight: 650, fontSize: '0.76rem' }}
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {/* Public Reviews on this Advertisement & Specialist */}
              <AdvertisementReviewsList
                advertisementId={selectedAd.id}
                professionalProfileId={selectedAd.professionalProfileId}
              />
            </Box>

            {/* Sticky Action Footer */}
            <Box
              sx={{
                p: 2,
                px: { xs: 2, md: 3 },
                borderTop: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                zIndex: 10,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar
                  src={selectedAd.professionalAvatarUrl}
                  alt={selectedAd.professionalName}
                  sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 800 }}
                >
                  {selectedAd.professionalName?.charAt(0) || 'P'}
                </Avatar>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                    <Typography fontWeight={800} sx={{ fontSize: '0.94rem', color: 'text.primary' }}>
                      {selectedAd.professionalName}
                    </Typography>
                    {Boolean((selectedAd as any).isProfessionalVerified || (selectedAd as any).verificationStatus === 2 || (selectedAd as any).verificationStatus === 'Verified') && (
                      <Tooltip title="Verified Marketplace Specialist" arrow>
                        <CheckCircleIcon sx={{ fontSize: 16, color: '#38bdf8' }} />
                      </Tooltip>
                    )}
                  </Box>
                  <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                    Verified Marketplace Specialist
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  onClick={() => setSelectedAd(null)}
                  sx={{ borderRadius: '10px', borderColor: 'divider', color: 'text.secondary' }}
                >
                  Close
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<ChatOutlinedIcon />}
                  onClick={handleInquireAndChat}
                  sx={{
                    borderRadius: '10px',
                    fontWeight: 750,
                    px: 2.5,
                  }}
                >
                  Inquire & Chat
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    const adId = selectedAd.id
                    setSelectedAd(null)
                    navigate(`/ad/${adId}`)
                  }}
                  sx={{
                    borderRadius: '10px',
                    fontWeight: 800,
                    px: 3,
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.45)',
                  }}
                >
                  View Full Page & Reviews
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Dialog>

      {/* Inquiry & Direct Chat Initiation Modal */}
      <Dialog
        open={Boolean(inquiryAd)}
        onClose={() => !isInquiryStarting && setInquiryAd(null)}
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
          Inquire & Message Specialist
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2 }}>
            Start a direct, verified conversation with <strong>{inquiryAd?.professionalName}</strong> regarding "<strong>{inquiryAd?.title}</strong>".
          </Typography>

          {inquiryError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {inquiryError}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Initial Message"
            placeholder="Introduce your project, requirements, or ask questions..."
            multiline
            rows={4}
            value={inquiryMessage}
            onChange={e => setInquiryMessage(e.target.value)}
            disabled={isInquiryStarting}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setInquiryAd(null)}
            disabled={isInquiryStarting}
            sx={{ color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<ChatOutlinedIcon />}
            onClick={handleConfirmStartChat}
            disabled={isInquiryStarting}
            sx={{
              borderRadius: '10px',
              fontWeight: 750,
              px: 3,
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
            }}
          >
            {isInquiryStarting ? <CircularProgress size={16} color="inherit" /> : 'Start Chat'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lightbox / Zoom Dialog */}
      <Dialog
        open={Boolean(zoomPhoto)}
        onClose={() => setZoomPhoto(null)}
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
            onClick={() => setZoomPhoto(null)}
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
          {zoomPhoto && (
            <Box
              component="img"
              src={zoomPhoto || ''}
              alt="Zoomed"
              sx={{
                maxWidth: '100%',
                maxHeight: '80vh',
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

import { useState, useEffect } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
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
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tooltip,
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import StarIcon from '@mui/icons-material/Star'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import FavoriteIcon from '@mui/icons-material/Favorite'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import CloseIcon from '@mui/icons-material/Close'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined'
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'
import { marketplaceApi, type MarketplaceFilterParams } from '../../marketplace/api/marketplaceApi'
import { AdvertisementReviewsList } from '../../marketplace/components/AdvertisementReviewsList'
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

const FAQ_ITEMS = [
  {
    question: 'How do I search and hire a specialist on OWJIFY?',
    answer:
      'You can browse our curated marketplace by category, keyword, or price. When you find an advertisement matching your requirements, click "Inquire & Chat" to communicate directly with the verified specialist, negotiate project scope, and confirm a service booking.',
  },
  {
    question: 'How are specialists on OWJIFY verified?',
    answer:
      'Every specialist goes through a multi-step verification process overseen by our support operators and administrators. This includes government ID verification, portfolio audits, and identity validation before any service advertisement can be published.',
  },
  {
    question: 'Can I negotiate the price or milestone terms with a specialist?',
    answer:
      'Yes! Advertisements list either hourly or fixed baseline estimates. You can use our built-in real-time messaging system to discuss custom requirements, deliverables, and customized budgets directly with the specialist before formalizing a booking.',
  },
  {
    question: 'What happens if I need assistance or have a dispute?',
    answer:
      'Our dedicated Support Helpdesk is available 24/7. Both clients and specialists can open support tickets right from their dashboards, where operators intervene promptly to resolve inquiries, review transaction logs, and ensure quality standards.',
  },
  {
    question: 'Can I offer my own services as a specialist?',
    answer:
      'Absolutely! If you currently have a Client account, you can click "Upgrade to Specialist" from your profile or navigation menu, set up your professional credentials and portfolio, and submit your identity for verification.',
  },
]

export function HomePage() {
  const { isAuthenticated, role, logout } = useAuth()
  const navigate = useNavigate()

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedPriceType, setSelectedPriceType] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest')

  // Advertisements & Categories Data
  const [ads, setAds] = useState<AdvertisementDto[]>([])
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoadingAds, setIsLoadingAds] = useState(true)

  // Selected Ad for Detail / Inquire Modal
  const [selectedAd, setSelectedAd] = useState<AdvertisementDetailDto | null>(null)
  const [selectedAdImage, setSelectedAdImage] = useState<string | null>(null)

  // Lightbox Zoom state
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null)

  // How it works tab state
  const [howItWorksTab, setHowItWorksTab] = useState(0)

  // User favorites
  const { data: userFavorites = [], refetch: refetchFavorites } = useCustomerFavorites()
  const toggleFavoriteMutation = useToggleFavorite()

  const favoriteIds = new Set(userFavorites.map((f: any) => f.advertisementId || f.advertisement?.id))

  // Fetch Categories on mount
  useEffect(() => {
    marketplaceApi.getCategories().then(res => {
      setCategories(res.data?.data || res.data || [])
    }).catch(() => {})
  }, [])

  // Fetch Advertisements
  const fetchAds = async () => {
    setIsLoadingAds(true)
    try {
      const params: MarketplaceFilterParams = {
        searchTerm: searchTerm.trim() || undefined,
        categoryId: selectedCategory || undefined,
        sortBy,
        pageSize: 12,
        status: 1, // Approved / Published ads only
      }

      if (selectedPriceType === 'fixed') params.priceType = 2
      if (selectedPriceType === 'hourly') params.priceType = 1

      const res = await marketplaceApi.getAdvertisements(params)
      setAds((res.data?.data as any)?.items || (res.data as any)?.items || [])
    } catch {
      setAds([])
    } finally {
      setIsLoadingAds(false)
    }
  }

  useEffect(() => {
    fetchAds()
  }, [selectedCategory, selectedPriceType, sortBy])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchTerm.trim()) params.set('query', searchTerm.trim())
    if (selectedCategory) params.set('categoryId', selectedCategory)
    if (selectedPriceType !== 'all') params.set('priceType', selectedPriceType)
    navigate(`/explore?${params.toString()}`)
  }

  const handleCategoryClick = (catId: string) => {
    navigate(`/explore?categoryId=${catId}`)
  }

  const handleTrendingClick = (tag: string) => {
    navigate(`/explore?query=${encodeURIComponent(tag)}`)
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

  // Booking Service Request State
  const [bookingAd, setBookingAd] = useState<AdvertisementDetailDto | null>(null)
  const [bookingTitle, setBookingTitle] = useState('')
  const [bookingDescription, setBookingDescription] = useState('')
  const [bookingBudget, setBookingBudget] = useState<number | string>('')
  const [isBookingLoading, setIsBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState('')

  const handleOpenBooking = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (selectedAd) {
      setBookingAd(selectedAd)
      setBookingTitle(`Project: ${selectedAd.title}`)
      setBookingDescription(`I would like to hire your service for "${selectedAd.title}".`)
      setBookingBudget(selectedAd.price || '')
      setBookingError('')
    }
  }

  const handleConfirmBooking = async () => {
    if (!bookingAd) return
    if (!bookingTitle.trim() || !bookingDescription.trim()) {
      setBookingError('Please enter a project title and description.')
      return
    }
    setIsBookingLoading(true)
    setBookingError('')
    try {
      await customerApi.createServiceRequest({
        professionalProfileId: bookingAd.professionalProfileId,
        advertisementId: bookingAd.id,
        title: bookingTitle.trim(),
        description: bookingDescription.trim(),
        budget: Number(bookingBudget) || undefined,
        location: bookingAd.location || 'Remote',
      })
      navigate('/dashboard/requests')
    } catch (err: any) {
      setBookingError(err?.response?.data?.message || 'Failed to create service booking. Please try again.')
      setIsBookingLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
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

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
      {/* Sticky Header / Navbar */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(9, 14, 23, 0.85)' : 'rgba(255, 255, 255, 0.85)'),
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 1.8,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Brand Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <OwjifyLogo />
              <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '0.12em', color: 'text.primary' }}>
                OWJIFY
              </Typography>
            </Box>

            {/* Quick Links */}
            <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
              <Typography
                component={Link}
                to="/explore"
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                Services
              </Typography>
              <Typography
                component="a"
                href="#categories"
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                Categories
              </Typography>
              <Typography
                component="a"
                href="#how-it-works"
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                How It Works
              </Typography>
              <Typography
                component="a"
                href="#about"
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                About Us
              </Typography>
              <Typography
                component="a"
                href="#faq"
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                FAQ
              </Typography>
            </Stack>

            {/* Actions: Theme Toggle & User Portal / Auth */}
            <Stack direction="row" spacing={1.5} alignItems="center">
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

      {/* Hero Section */}
      <Box
        sx={{
          pt: { xs: 6, md: 10 },
          pb: { xs: 6, md: 8 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: theme =>
            theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at 50% 10%, rgba(168, 85, 247, 0.15) 0%, rgba(9, 14, 23, 0) 70%)'
              : 'radial-gradient(circle at 50% 10%, rgba(124, 58, 237, 0.08) 0%, rgba(255, 255, 255, 0) 70%)',
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 1.15,
              fontSize: { xs: '2.2rem', sm: '3.2rem', md: '4rem' },
              color: 'text.primary',
              maxWidth: 900,
              mx: 'auto',
              mb: 2.5,
            }}
          >
            Find & Hire Certified Specialists <br />
            <span style={{ color: 'var(--accent-purple)' }}>for Any Digital Project.</span>
          </Typography>

          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: { xs: '1rem', md: '1.18rem' },
              maxWidth: 720,
              mx: 'auto',
              lineHeight: 1.7,
              mb: 5,
            }}
          >
            Connect directly with verified software engineers, UI/UX designers, marketing strategists, and consultants. Negotiate milestones, chat in real-time, and get exceptional results.
          </Typography>

          {/* Interactive Search Bar Box */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              p: 1.5,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '20px',
              maxWidth: 860,
              mx: 'auto',
              boxShadow: '0 12px 36px rgba(0,0,0,0.25)',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 1.5,
              alignItems: 'center',
              mb: 4,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="What service are you looking for? (e.g. React, UI/UX, SEO...)"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  border: 'none',
                  bgcolor: 'transparent',
                  fontSize: '0.95rem',
                  '& fieldset': { border: 'none' },
                },
              }}
            />

            <Select
              size="small"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              displayEmpty
              sx={{
                minWidth: { xs: '100%', sm: 180 },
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

            <Select
              size="small"
              value={selectedPriceType}
              onChange={e => setSelectedPriceType(e.target.value)}
              sx={{
                minWidth: { xs: '100%', sm: 130 },
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: 650,
              }}
            >
              <MenuItem value="all">Any Price</MenuItem>
              <MenuItem value="fixed">Fixed Price</MenuItem>
              <MenuItem value="hourly">Hourly Rate</MenuItem>
            </Select>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<SearchIcon />}
              sx={{
                borderRadius: '14px',
                px: 3.5,
                py: 1.2,
                fontWeight: 800,
                fontSize: '0.92rem',
                flexShrink: 0,
                width: { xs: '100%', sm: 'auto' },
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
              }}
            >
              Search
            </Button>
          </Box>

          {/* Quick Trending Tags */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', fontWeight: 700 }}>
              Popular:
            </Typography>
            {['React & Next.js', 'UI/UX Design', 'Full-Stack .NET', 'Brand Identity', 'Mobile Apps', 'Cloud Architecture'].map(tag => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                onClick={() => handleTrendingClick(tag)}
                sx={{
                  bgcolor: 'action.hover',
                  color: 'text.primary',
                  cursor: 'pointer',
                  fontWeight: 650,
                  fontSize: '0.74rem',
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                  },
                }}
              />
            ))}
          </Box>
        </Container>
      </Box>

      {/* Trust Metrics Bar */}
      <Box
        sx={{
          py: 4,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f8fafc'),
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              gap: 3,
              textAlign: 'center',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
              <VerifiedUserOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography fontWeight={850} sx={{ fontSize: '1rem', color: 'text.primary' }}>
                  100% Verified
                </Typography>
                <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                  Audited specialist IDs
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
              <ChatOutlinedIcon sx={{ color: 'primary.main', fontSize: 32 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography fontWeight={850} sx={{ fontSize: '1rem', color: 'text.primary' }}>
                  Direct Chat
                </Typography>
                <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                  Consult before booking
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
              <SecurityOutlinedIcon sx={{ color: '#34d399', fontSize: 32 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography fontWeight={850} sx={{ fontSize: '1rem', color: 'text.primary' }}>
                  Milestone Escrow
                </Typography>
                <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                  Safe & protected agreements
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
              <SpeedOutlinedIcon sx={{ color: '#fb923c', fontSize: 32 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography fontWeight={850} sx={{ fontSize: '1rem', color: 'text.primary' }}>
                  Rapid Quotes
                </Typography>
                <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                  Average response &lt; 2 hrs
                </Typography>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Categories Explorer Section */}
      <Box id="categories" sx={{ py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Typography variant="overline" sx={{ color: '#38bdf8', fontWeight: 800, letterSpacing: '0.1em' }}>
              POPULAR SPECIALIZATIONS
            </Typography>
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              Explore Services by Category
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              gap: 2.5,
            }}
          >
            {categories.slice(0, 8).map((cat: CategoryDto) => (
              <Card
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                sx={{
                  p: 3,
                  cursor: 'pointer',
                  borderRadius: '16px',
                  border: '1.5px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: 'var(--card-shadow)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    transform: 'translateY(-3px)',
                  },
                }}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    bgcolor: 'rgba(168, 85, 247, 0.12)',
                    color: 'primary.main',
                    display: 'grid',
                    placeItems: 'center',
                    mb: 2,
                  }}
                >
                  <CategoryOutlinedIcon />
                </Box>
                <Typography fontWeight={800} sx={{ fontSize: '1rem', color: 'text.primary', mb: 0.5 }}>
                  {cat.name}
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                  {cat.description || 'Verified specialist services'}
                </Typography>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Live Marketplace Advertisements Section */}
      <Box
        id="marketplace"
        sx={{
          py: 8,
          bgcolor: theme => (theme.palette.mode === 'dark' ? '#070b12' : '#f8fafc'),
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          {/* Section Header with Explore All Action */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 4 }}>
            <Box>
              <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.1em' }}>
                CERTIFIED LISTINGS
              </Typography>
              <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
                Featured Specialist Services
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                component={Link}
                to="/explore"
                variant="outlined"
                color="primary"
                size="small"
                sx={{
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  px: 2,
                  py: 0.8,
                }}
              >
                Open Search & All Filters
              </Button>

              <Select
                size="small"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                sx={{
                  borderRadius: '10px',
                  bgcolor: 'background.paper',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  minWidth: 150,
                }}
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                <MenuItem value="price_desc">Price: High to Low</MenuItem>
                <MenuItem value="rating">Top Rated</MenuItem>
              </Select>
            </Box>
          </Box>

          {/* Cards Grid */}
          {isLoadingAds ? (
            <Box sx={{ p: 8, textAlign: 'center' }}>
              <CircularProgress size={36} />
              <Typography sx={{ mt: 2, color: 'text.secondary' }}>
                Loading verified advertisements...
              </Typography>
            </Box>
          ) : ads.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', borderRadius: '16px', border: '1px solid', borderColor: 'divider' }}>
              <StorefrontOutlinedIcon sx={{ fontSize: 52, color: 'text.secondary', opacity: 0.4, mb: 1.5 }} />
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                No advertisements found
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 3 }}>
                Try adjusting your search query, clearing category filters, or selecting a different price range.
              </Typography>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('')
                  setSelectedPriceType('all')
                }}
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
                  gap: 3,
                }}
              >
                {ads.map((ad: AdvertisementDto) => {
                const isFavorited = favoriteIds.has(ad.id)
                const displayPhoto =
                  ad.primaryImageUrl ||
                  (ad.imageUrls && ad.imageUrls.length > 0 ? ad.imageUrls[0] : null) ||
                  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop'

                return (
                  <Card
                    key={ad.id}
                    onClick={() => handleOpenAdDetail(ad.id)}
                    sx={{
                      borderRadius: '16px',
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
                    <Box sx={{ position: 'relative', height: 200, bgcolor: '#090e17', overflow: 'hidden' }}>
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

                      {/* Solid Price Badge - Opaque Dark Background */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          px: 1.5,
                          py: 0.6,
                          borderRadius: '8px',
                          bgcolor: '#090e17',
                          border: '1.5px solid rgba(52, 211, 153, 0.4)',
                          color: '#34d399',
                          fontWeight: 850,
                          fontSize: '0.86rem',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                        }}
                      >
                        ${ad.price} {ad.priceType === 1 ? '/hr' : 'Fixed'}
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

                      {/* Specialist Info Row with Verified Badge */}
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
                            {(ad.isProfessionalVerified || (ad as any).verificationStatus === 2 || (ad as any).verificationStatus === 'Verified') && (
                              <Tooltip title="Verified Marketplace Specialist" arrow>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#38bdf8' }} />
                              </Tooltip>
                            )}
                          </Box>
                        </Box>

                        {ad.professionalRating > 0 ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                            <StarIcon sx={{ fontSize: 16, color: '#facc15' }} />
                            <Typography fontWeight={800} sx={{ fontSize: '0.82rem', color: 'text.primary' }}>
                              {ad.professionalRating.toFixed(1)}
                            </Typography>
                          </Box>
                        ) : (
                          <Chip label="New Specialist" size="small" sx={{ fontSize: '0.68rem', height: 20 }} />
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
                            handleOpenAdDetail(ad.id)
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

            <Box sx={{ textAlign: 'center', mt: 5 }}>
              <Button
                component={Link}
                to="/explore"
                variant="contained"
                color="primary"
                size="large"
                startIcon={<StorefrontOutlinedIcon />}
                sx={{
                  borderRadius: '12px',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  px: 4,
                  py: 1.3,
                  boxShadow: '0 4px 18px rgba(168, 85, 247, 0.4)',
                }}
              >
                Browse All Marketplace Services & Search
              </Button>
            </Box>
            </>
          )}
        </Container>
      </Box>

      {/* "How It Works" Section */}
      <Box id="how-it-works" sx={{ py: 9 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.1em' }}>
              SIMPLE & TRANSPARENT
            </Typography>
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em', mb: 2 }}>
              How OWJIFY Works
            </Typography>

            <Box sx={{ display: 'inline-block', bgcolor: 'action.hover', p: 0.5, borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}>
              <Tabs
                value={howItWorksTab}
                onChange={(_, v) => setHowItWorksTab(v)}
                sx={{
                  minHeight: 38,
                  '& .MuiTab-root': {
                    minHeight: 36,
                    borderRadius: '10px',
                    fontWeight: 750,
                    fontSize: '0.84rem',
                    textTransform: 'none',
                    px: 3,
                  },
                  '& .Mui-selected': {
                    bgcolor: 'primary.main',
                    color: '#ffffff !important',
                  },
                  '& .MuiTabs-indicator': { display: 'none' },
                }}
              >
                <Tab label="For Clients" />
                <Tab label="For Specialists" />
              </Tabs>
            </Box>
          </Box>

          {howItWorksTab === 0 ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 3,
              }}
            >
              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: 'primary.main', opacity: 0.4, mb: 1 }}>
                  01
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Discover & Filter Services
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Search through verified advertisements by category, skillset, hourly rate, or project scope to locate the exact specialist you need.
                </Typography>
              </Card>

              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: '#38bdf8', opacity: 0.4, mb: 1 }}>
                  02
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Direct Real-Time Chat
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Open a conversation with the specialist, discuss specifications, review their past portfolio deliverables, and agree on pricing.
                </Typography>
              </Card>

              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: '#34d399', opacity: 0.4, mb: 1 }}>
                  03
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Receive Deliverables & Review
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Track project status from your dashboard, approve completed milestones, and leave verified ratings to guide other clients.
                </Typography>
              </Card>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 3,
              }}
            >
              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: 'primary.main', opacity: 0.4, mb: 1 }}>
                  01
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Submit Identity Verification
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Upgrade your account, upload your portfolio samples and verification documents, and get verified by our operator compliance team.
                </Typography>
              </Card>

              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: '#38bdf8', opacity: 0.4, mb: 1 }}>
                  02
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Publish Service Advertisements
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Create detailed listings showcasing your skills, upload multiple high-resolution photos, and set transparent fixed or hourly rates.
                </Typography>
              </Card>

              <Card sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'var(--card-shadow)' }}>
                <Typography variant="h3" fontWeight={900} sx={{ color: '#34d399', opacity: 0.4, mb: 1 }}>
                  03
                </Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                  Receive Inquiries & Deliver
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  Reply to client messages right from your Specialist Inbox, confirm contracts, complete project milestones, and earn top reviews.
                </Typography>
              </Card>
            </Box>
          )}
        </Container>
      </Box>

      {/* About Us Section */}
      <Box
        id="about"
        sx={{
          py: 9,
          bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f8fafc'),
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: 5, alignItems: 'center' }}>
            <Box>
              <Typography variant="overline" sx={{ color: '#38bdf8', fontWeight: 800, letterSpacing: '0.1em' }}>
                ABOUT OWJIFY
              </Typography>
              <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em', mb: 2 }}>
                Engineering Trust in the Freelance Economy
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.94rem', lineHeight: 1.8, mb: 3 }}>
                OWJIFY was founded on a simple principle: high-stakes projects deserve vetted specialists, not guesswork. We bridge the gap between discerning companies and certified independent talent through strict operator oversight, direct communication, and contractual clarity.
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.94rem', lineHeight: 1.8, mb: 4 }}>
                Unlike cluttered generic gig sites, every advertisement on OWJIFY is reviewed by support operators before going live. Photos are verified, skills are matched to standardized taxonomy, and disputes are handled with human-first care.
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  color="primary"
                  sx={{ borderRadius: '10px', fontWeight: 750, px: 3, py: 1.1 }}
                >
                  Join OWJIFY
                </Button>
                <Button
                  component="a"
                  href="#marketplace"
                  variant="outlined"
                  sx={{ borderRadius: '10px', fontWeight: 750, px: 3, py: 1.1, borderColor: 'divider', color: 'text.primary' }}
                >
                  Explore Services
                </Button>
              </Box>
            </Box>

            {/* Platform Metrics Card */}
            <Card
              sx={{
                p: 4,
                borderRadius: '20px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <Typography variant="h6" fontWeight={850} sx={{ color: 'text.primary', mb: 3 }}>
                OWJIFY by the Numbers
              </Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3 }}>
                <Box>
                  <Typography variant="h4" fontWeight={900} sx={{ color: 'primary.main', mb: 0.5 }}>
                    100%
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    Operator-vetted listings
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="h4" fontWeight={900} sx={{ color: '#38bdf8', mb: 0.5 }}>
                    99.4%
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    Client satisfaction rate
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="h4" fontWeight={900} sx={{ color: '#34d399', mb: 0.5 }}>
                    &lt; 2 hrs
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    Average specialist response
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="h4" fontWeight={900} sx={{ color: '#fb923c', mb: 0.5 }}>
                    24/7
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    Active support operators
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Box>
        </Container>
      </Box>

      {/* FAQ Section */}
      <Box id="faq" sx={{ py: 9 }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.1em' }}>
              FREQUENTLY ASKED QUESTIONS
            </Typography>
            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              Got Questions? We've Got Answers.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {FAQ_ITEMS.map((faq, index) => (
              <Accordion
                key={index}
                elevation={0}
                sx={{
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '14px !important',
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: 'text.secondary' }} />}
                  sx={{ px: 3, py: 1 }}
                >
                  <Typography fontWeight={750} sx={{ fontSize: '0.98rem', color: 'text.primary' }}>
                    {faq.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                  <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', lineHeight: 1.7 }}>
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Call To Action Banner */}
      <Box
        sx={{
          py: 8,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f1f5f9'),
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={900} sx={{ color: 'text.primary', mb: 2, letterSpacing: '-0.03em' }}>
            Ready to Elevate Your Next Project?
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '1.05rem', maxWidth: 560, mx: 'auto', mb: 4, lineHeight: 1.6 }}>
            Join hundreds of forward-thinking clients and top-tier specialists on OWJIFY today.
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              component={Link}
              to="/register"
              variant="contained"
              color="primary"
              size="large"
              sx={{ borderRadius: '12px', fontWeight: 800, px: 4, py: 1.4, boxShadow: '0 4px 18px rgba(168, 85, 247, 0.4)' }}
            >
              Get Started Free
            </Button>
            <Button
              component="a"
              href="#marketplace"
              variant="outlined"
              size="large"
              sx={{ borderRadius: '12px', fontWeight: 750, px: 3.5, py: 1.4, borderColor: 'divider', color: 'text.primary' }}
            >
              Explore Services
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 6,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: theme => (theme.palette.mode === 'dark' ? '#05070c' : '#ffffff'),
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' }, gap: 4, mb: 6 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <OwjifyLogo />
                <Typography variant="h6" fontWeight={900} sx={{ letterSpacing: '0.12em', color: 'text.primary' }}>
                  OWJIFY
                </Typography>
              </Box>
              <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', maxWidth: 320, lineHeight: 1.6, mb: 2 }}>
                The next-generation marketplace connecting businesses and clients with certified, operator-verified digital specialists.
              </Typography>
            </Box>

            <Box>
              <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary', mb: 2 }}>
                Platform
              </Typography>
              <Stack spacing={1}>
                <Typography component="a" href="#marketplace" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  Browse Services
                </Typography>
                <Typography component="a" href="#categories" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  Service Categories
                </Typography>
                <Typography component="a" href="#how-it-works" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  How It Works
                </Typography>
              </Stack>
            </Box>

            <Box>
              <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary', mb: 2 }}>
                Account
              </Typography>
              <Stack spacing={1}>
                <Typography component={Link} to="/login" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  Client Sign In
                </Typography>
                <Typography component={Link} to="/register" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  Register Account
                </Typography>
                <Typography component={Link} to="/dashboard/support" sx={{ fontSize: '0.82rem', color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  Help & Support
                </Typography>
              </Stack>
            </Box>

            <Box>
              <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary', mb: 2 }}>
                Trust & Legal
              </Typography>
              <Stack spacing={1}>
                <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                  Terms of Service
                </Typography>
                <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                  Privacy Policy
                </Typography>
                <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                  Verification Standards
                </Typography>
              </Stack>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'divider', mb: 3 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
              © {new Date().getFullYear()} OWJIFY Marketplace Suite. All rights reserved.
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
              Built with precision for verified excellence.
            </Typography>
          </Box>
        </Container>
      </Box>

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
                      src={selectedAdImage || (selectedAd.images && selectedAd.images[0]?.imageUrl) || ''}
                      alt={selectedAd.title}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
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
                      ${selectedAd.price} {selectedAd.priceType === 1 ? '/hr' : 'Fixed'}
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
                    {(selectedAd.isProfessionalVerified || (selectedAd as any).verificationStatus === 2 || (selectedAd as any).verificationStatus === 'Verified') && (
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
                  startIcon={<AssignmentOutlinedIcon />}
                  onClick={handleOpenBooking}
                  sx={{
                    borderRadius: '10px',
                    fontWeight: 800,
                    px: 3,
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.45)',
                  }}
                >
                  Book Service
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Dialog>

      {/* Booking Service Request Modal */}
      <Dialog
        open={Boolean(bookingAd)}
        onClose={() => !isBookingLoading && setBookingAd(null)}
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
          Create Service Booking
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', mb: 2 }}>
            Book <strong>{bookingAd?.professionalName}</strong> for this project. Once submitted, this booking will appear in <strong>My Service Bookings</strong> and create a dedicated communication thread.
          </Typography>

          {bookingError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {bookingError}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Project Title"
            value={bookingTitle}
            onChange={e => setBookingTitle(e.target.value)}
            disabled={isBookingLoading}
            size="small"
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Estimated Budget ($)"
            type="number"
            value={bookingBudget}
            onChange={e => setBookingBudget(e.target.value)}
            disabled={isBookingLoading}
            size="small"
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Project Scope & Requirements"
            placeholder="Describe what needs to be delivered, milestones, and any specific requests..."
            multiline
            rows={4}
            value={bookingDescription}
            onChange={e => setBookingDescription(e.target.value)}
            disabled={isBookingLoading}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setBookingAd(null)}
            disabled={isBookingLoading}
            sx={{ color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AssignmentOutlinedIcon />}
            onClick={handleConfirmBooking}
            disabled={isBookingLoading}
            sx={{
              borderRadius: '10px',
              fontWeight: 800,
              px: 3,
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
            }}
          >
            {isBookingLoading ? <CircularProgress size={16} color="inherit" /> : 'Confirm Booking'}
          </Button>
        </DialogActions>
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

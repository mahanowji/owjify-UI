import {
  Avatar,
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
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined'
import FavoriteIcon from '@mui/icons-material/Favorite'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'

import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import {
  useCustomerTickets,
  useCustomerConversations,
  useCustomerFavorites,
} from '../hooks/useCustomer'
import type { ConversationDto, FavoriteAdvertisementDto } from '../types/customer.types'

function formatPriceType(priceType: any): string {
  const s = String(priceType).toLowerCase()
  if (priceType === 2 || s === 'hourly' || s === '2') return '/hr'
  if (priceType === 1 || s === 'fixed' || s === '1') return 'Fixed'
  if (priceType === 3 || s === 'startingat' || s === '3') return 'Starting at'
  if (priceType === 4 || s === 'negotiable' || s === '4') return 'Negotiable'
  return 'Fixed'
}

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const { data: ticketsData, isLoading: isTicketsLoading } = useCustomerTickets({ pageSize: 5 })
  const { data: conversations = [], isLoading: isConversationsLoading } = useCustomerConversations()
  const { data: favorites = [], isLoading: isFavoritesLoading } = useCustomerFavorites()

  const totalUnreadMessages = conversations.reduce((acc: number, curr: ConversationDto) => acc + (curr.unreadCount || 0), 0)

  const ticketItems = ticketsData?.items || []
  const totalTickets = ticketsData?.totalCount ?? ticketItems.length
  const openTickets = ticketItems.filter(t => t.status === 'Open' || t.status === 1 || t.status === 'InProgress' || t.status === 2).length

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
            Browse your saved favorite specialists, start direct conversations, and manage your account.
          </Typography>
        </Box>

        {/* Quick action buttons */}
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
            to="/dashboard/favorites"
            variant="outlined"
            startIcon={<FavoriteIcon sx={{ color: '#fb7185' }} />}
            sx={{
              fontWeight: 750,
              borderRadius: '12px',
              px: 2.5,
              py: 1.2,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: '#fb7185',
                color: '#fb7185',
              },
            }}
          >
            My Favorites ({favorites.length})
          </Button>
        </Box>
      </Box>

      {/* KPI Overview Cards: Favorites, Chats, Support */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)',
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        <Card
          component={Link}
          to="/dashboard/favorites"
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
            textDecoration: 'none',
            display: 'block',
            transition: 'all 0.2s ease',
            '&:hover': { borderColor: '#fb7185', transform: 'translateY(-2px)' },
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Saved Favorites
              </Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'rgba(251, 113, 133, 0.12)',
                  color: '#fb7185',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <FavoriteIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isFavoritesLoading ? <CircularProgress size={24} /> : favorites.length}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: '#fb7185', fontWeight: 700 }}>
              Shortlisted specialists & ads →
            </Typography>
          </CardContent>
        </Card>

        <Card
          component={Link}
          to="/dashboard/chats"
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
            textDecoration: 'none',
            display: 'block',
            transition: 'all 0.2s ease',
            '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Messages & Chats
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
                <ChatOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isConversationsLoading ? <CircularProgress size={24} /> : conversations.length}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: totalUnreadMessages > 0 ? '#34d399' : 'text.secondary', fontWeight: 700 }}>
              {totalUnreadMessages > 0 ? `${totalUnreadMessages} unread messages` : 'Inbox active →'}
            </Typography>
          </CardContent>
        </Card>

        <Card
          component={Link}
          to="/dashboard/support"
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
            textDecoration: 'none',
            display: 'block',
            transition: 'all 0.2s ease',
            '&:hover': { borderColor: '#34d399', transform: 'translateY(-2px)' },
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>
                Support Tickets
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
                <SupportAgentOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isTicketsLoading ? <CircularProgress size={24} /> : totalTickets}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: openTickets > 0 ? '#facc15' : 'text.secondary', fontWeight: 700 }}>
              {openTickets > 0 ? `${openTickets} open inquiries` : 'Helpdesk active →'}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Main Dual Grid: Favorites List & Direct Chats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1.2fr' }, gap: 3, mb: 4 }}>
        {/* Saved Favorites Section (لیست علاقه‌مندی‌ها) */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <FavoriteIcon sx={{ color: '#fb7185', fontSize: 26 }} />
              <Box>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                  My Saved Favorites
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                  Specialists and advertisements you have bookmarked
                </Typography>
              </Box>
            </Box>

            <Button
              component={Link}
              to="/dashboard/favorites"
              size="small"
              endIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 750, fontSize: '0.78rem', color: '#fb7185' }}
            >
              View All ({favorites.length})
            </Button>
          </Box>

          {isFavoritesLoading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : favorites.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <FavoriteBorderOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', opacity: 0.4, mb: 1 }} />
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2 }}>
                No saved favorites yet. Browse specialist advertisements and click the heart icon to save them here.
              </Typography>
              <Button
                component={Link}
                to="/"
                variant="contained"
                size="small"
                sx={{ borderRadius: '8px', fontWeight: 750 }}
              >
                Browse Marketplace
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
              {favorites.slice(0, 4).map((fav: FavoriteAdvertisementDto) => {
                const ad = fav.advertisement
                if (!ad) return null

                return (
                  <Box
                    key={fav.id}
                    sx={{
                      p: 2,
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'action.hover',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        src={ad.primaryImageUrl || (ad.imageUrls && ad.imageUrls[0])}
                        variant="rounded"
                        sx={{ width: 48, height: 48, borderRadius: '8px' }}
                      />

                      <Box>
                        <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary' }}>
                          {ad.title}
                        </Typography>
                        <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                          Specialist: <strong>{ad.professionalName}</strong> • ${ad.price} {formatPriceType(ad.priceType)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Button
                        component={Link}
                        to={`/ad/${ad.id}`}
                        size="small"
                        variant="outlined"
                        sx={{
                          borderRadius: '8px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          borderColor: 'divider',
                          color: 'text.secondary',
                        }}
                      >
                        View Ad
                      </Button>

                      <Button
                        component={Link}
                        to={`/dashboard/chats`}
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<ChatOutlinedIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          borderRadius: '8px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                        }}
                      >
                        Chat
                      </Button>
                    </Box>
                  </Box>
                )
              })}
            </Box>
          )}
        </Card>

        {/* Quick Messaging Inquiries */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <ChatOutlinedIcon sx={{ color: 'primary.main', fontSize: 26 }} />
              <Box>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                  Recent Chats
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                  Direct communication
                </Typography>
              </Box>
            </Box>

            <Button
              component={Link}
              to="/dashboard/chats"
              size="small"
              endIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 750, fontSize: '0.78rem' }}
            >
              Open Inbox
            </Button>
          </Box>

          {isConversationsLoading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : conversations.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
                No active messages. You can chat with any specialist directly from their advertisement!
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {conversations.slice(0, 4).map((c: ConversationDto) => {
                const partner = c.participants.find(p => p.userId !== user?.userId)

                return (
                  <Box
                    key={c.id}
                    component={Link}
                    to="/dashboard/chats"
                    sx={{
                      p: 1.5,
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: 'divider',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      transition: 'background-color 0.2s',
                      '&:hover': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  >
                    <Avatar
                      src={partner?.avatarUrl}
                      alt={partner?.fullName}
                      sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontWeight: 800 }}
                    >
                      {partner?.fullName?.charAt(0) || 'S'}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography fontWeight={750} sx={{ fontSize: '0.86rem', color: 'text.primary' }}>
                          {partner?.fullName || c.title || 'Specialist'}
                        </Typography>
                        {c.unreadCount > 0 && (
                          <Chip
                            label={`${c.unreadCount} new`}
                            size="small"
                            color="primary"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 800 }}
                          />
                        )}
                      </Box>

                      <Typography
                        sx={{
                          fontSize: '0.76rem',
                          color: 'text.secondary',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {c.lastMessage?.content || 'Click to view conversation'}
                      </Typography>
                    </Box>
                  </Box>
                )
              })}
            </Box>
          )}
        </Card>
      </Box>

      {/* Bottom Hub Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <StorefrontOutlinedIcon sx={{ color: '#38bdf8', fontSize: 32, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 0.5 }}>
            Browse Specialists
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Explore verified advertisements across web development, mobile apps, UI/UX design, and business strategy.
          </Typography>
          <Button
            component={Link}
            to="/"
            variant="contained"
            color="primary"
            size="small"
            endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: '8px', fontWeight: 750 }}
          >
            Explore Listings
          </Button>
        </Card>

        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <FavoriteBorderOutlinedIcon sx={{ color: '#fb7185', fontSize: 32, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 0.5 }}>
            Saved Favorites
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Review your shortlisted specialist profiles and saved advertisements anytime for direct communication.
          </Typography>
          <Button
            component={Link}
            to="/dashboard/favorites"
            variant="outlined"
            size="small"
            endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: '8px', fontWeight: 750, borderColor: 'divider', color: 'text.primary' }}
          >
            View Saved ({favorites.length})
          </Button>
        </Card>

        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <SupportAgentOutlinedIcon sx={{ color: '#34d399', fontSize: 32, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 0.5 }}>
            Support & Helpdesk
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Have a question or dispute? Create an inquiry and communicate directly with dedicated support operators.
          </Typography>
          <Button
            component={Link}
            to="/dashboard/support"
            variant="outlined"
            size="small"
            endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: '8px', fontWeight: 750, borderColor: 'divider', color: 'text.primary' }}
          >
            Open Ticket
          </Button>
        </Card>
      </Box>
    </Box>
  )
}
export default CustomerDashboardPage

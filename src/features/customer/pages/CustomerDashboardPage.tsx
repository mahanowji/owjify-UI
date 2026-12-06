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
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'

import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import {
  useCustomerTickets,
  useCustomerRequests,
  useCustomerConversations,
  useCustomerFavorites,
} from '../hooks/useCustomer'
import type { ServiceRequestDto, ConversationDto } from '../types/customer.types'

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const { data: ticketsData, isLoading: isTicketsLoading } = useCustomerTickets({ pageSize: 5 })
  const { data: requestsData, isLoading: isRequestsLoading } = useCustomerRequests({ pageSize: 5 })
  const { data: conversations = [], isLoading: isConversationsLoading } = useCustomerConversations()
  const { data: favorites = [], isLoading: isFavoritesLoading } = useCustomerFavorites()

  const requests: ServiceRequestDto[] = requestsData?.items || []
  const totalRequests = requestsData?.totalCount ?? requests.length
  const activeRequests = requests.filter(r => r.status === 'Pending' || r.status === 0 || r.status === 'Accepted' || r.status === 1 || r.status === 'InProgress' || r.status === 2).length

  const totalUnreadMessages = conversations.reduce((acc: number, curr: ConversationDto) => acc + (curr.unreadCount || 0), 0)

  const ticketItems = ticketsData?.items || []
  const totalTickets = ticketsData?.totalCount ?? ticketItems.length
  const openTickets = ticketItems.filter(t => t.status === 'Open' || t.status === 1 || t.status === 'InProgress' || t.status === 2).length

  const getStatusBadge = (status: number | string) => {
    let label = 'Pending'
    let color = '#facc15'
    let border = 'rgba(250, 204, 21, 0.4)'

    if (status === 'Accepted' || status === 1) {
      label = 'Accepted'
      color = '#38bdf8'
      border = 'rgba(56, 189, 248, 0.4)'
    } else if (status === 'InProgress' || status === 2) {
      label = 'In Progress'
      color = '#a855f7'
      border = 'rgba(168, 85, 247, 0.4)'
    } else if (status === 'Completed' || status === 3) {
      label = 'Completed'
      color = '#34d399'
      border = 'rgba(52, 211, 153, 0.4)'
    } else if (status === 'Cancelled' || status === 4) {
      label = 'Cancelled'
      color = '#94a3b8'
      border = 'rgba(148, 163, 184, 0.4)'
    } else if (status === 'Rejected' || status === 5) {
      label = 'Declined'
      color = '#fb7185'
      border = 'rgba(251, 113, 133, 0.4)'
    }

    return (
      <Box
        sx={{
          px: 1.2,
          py: 0.3,
          borderRadius: '6px',
          bgcolor: '#090e17',
          color: color,
          border: '1.5px solid',
          borderColor: border,
          fontWeight: 800,
          fontSize: '0.72rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.6,
        }}
      >
        <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: color }} />
        {label}
      </Box>
    )
  }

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
            Manage your service bookings, communicate directly with certified specialists, monitor active milestones, and explore the OWJIFY marketplace.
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
            to="/dashboard/chats"
            variant="outlined"
            startIcon={<ChatOutlinedIcon />}
            sx={{
              fontWeight: 750,
              borderRadius: '12px',
              px: 2.5,
              py: 1.2,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                color: 'primary.main',
              },
            }}
          >
            Open Messages {totalUnreadMessages > 0 && `(${totalUnreadMessages})`}
          </Button>
        </Box>
      </Box>

      {/* KPI Overview Cards */}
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
              {isRequestsLoading ? <CircularProgress size={24} /> : totalRequests}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 700 }}>
              {activeRequests} active in progress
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
              {totalUnreadMessages > 0 ? `${totalUnreadMessages} unread messages` : 'Up to date'}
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
                Saved Services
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
                <FavoriteBorderOutlinedIcon fontSize="small" />
              </Box>
            </Box>

            <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
              {isFavoritesLoading ? <CircularProgress size={24} /> : favorites.length}
            </Typography>

            <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
              Favorited specialist ads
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
              {openTickets > 0 ? `${openTickets} open inquiries` : 'All resolved'}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Main Dual Grid: Recent Bookings & Direct Chats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1.2fr' }, gap: 3, mb: 4 }}>
        {/* Recent Service Bookings */}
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
              <AssignmentOutlinedIcon sx={{ color: '#38bdf8', fontSize: 26 }} />
              <Box>
                <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                  Recent Service Bookings
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                  Latest project inquiries and contracted milestones
                </Typography>
              </Box>
            </Box>

            <Button
              component={Link}
              to="/dashboard/requests"
              size="small"
              endIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 750, fontSize: '0.78rem' }}
            >
              View All
            </Button>
          </Box>

          {isRequestsLoading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : requests.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2 }}>
                No active service bookings yet. Explore specialist advertisements to get started.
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
              {requests.slice(0, 4).map((req: ServiceRequestDto) => (
                <Box
                  key={req.id}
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
                      src={req.professionalAvatarUrl}
                      alt={req.professionalName}
                      sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontWeight: 800 }}
                    >
                      {req.professionalName?.charAt(0) || 'P'}
                    </Avatar>

                    <Box>
                      <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary' }}>
                        {req.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                        Specialist: <strong>{req.professionalName}</strong> • {new Date(req.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {getStatusBadge(req.status)}

                    <Button
                      component={Link}
                      to="/dashboard/chats"
                      size="small"
                      variant="outlined"
                      sx={{
                        borderRadius: '8px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        borderColor: 'divider',
                      }}
                    >
                      Chat
                    </Button>
                  </Box>
                </Box>
              ))}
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
            Review your shortlisted specialist profiles and saved advertisements anytime for future collaboration.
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

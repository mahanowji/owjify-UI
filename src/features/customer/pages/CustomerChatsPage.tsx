import { useState, useEffect, useRef } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  Tooltip,
} from '@mui/material'

import SendIcon from '@mui/icons-material/Send'
import SearchIcon from '@mui/icons-material/Search'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import RefreshIcon from '@mui/icons-material/Refresh'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'

import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import {
  useCustomerConversations,
  useCustomerConversationMessages,
  useSendMessage,
  useDeleteMessage,
  useMarkConversationRead,
} from '../hooks/useCustomer'
import type { ConversationDto, MessageDto } from '../types/customer.types'

export function CustomerChatsPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const targetConvId = searchParams.get('conversationId')

  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(targetConvId)
  const [searchTerm, setSearchTerm] = useState('')
  const [messageText, setMessageText] = useState('')
  const [showMobileChat, setShowMobileChat] = useState(Boolean(targetConvId))

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch all user conversations
  const {
    data: conversations = [],
    isLoading: isConversationsLoading,
    refetch: refetchConversations,
  } = useCustomerConversations()

  // Fetch active conversation messages
  const {
    data: messagesData,
    isLoading: isMessagesLoading,
    refetch: refetchMessages,
  } = useCustomerConversationMessages(selectedConversationId || undefined)

  const sendMessageMutation = useSendMessage()
  const deleteMessageMutation = useDeleteMessage()
  const markReadMutation = useMarkConversationRead()

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await deleteMessageMutation.mutateAsync(messageId)
    } catch {
      // Handled
    }
  }

  const messagesList: MessageDto[] = messagesData?.items || []

  // Auto-select conversation
  useEffect(() => {
    if (targetConvId) {
      setSelectedConversationId(targetConvId)
      setShowMobileChat(true)
    } else if (!selectedConversationId && conversations.length > 0) {
      setSelectedConversationId(conversations[0].id)
    }
  }, [conversations, targetConvId])

  // Mark as read when conversation is selected
  useEffect(() => {
    if (selectedConversationId) {
      markReadMutation.mutate(selectedConversationId)
    }
  }, [selectedConversationId])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messagesList.length])

  const selectedConversation = conversations.find((c: ConversationDto) => c.id === selectedConversationId)

  // Identify the other participant (the professional)
  const otherParticipant = selectedConversation?.participants.find(p => p.userId !== user?.userId)

  const filteredConversations = conversations.filter((c: ConversationDto) => {
    const other = c.participants.find(p => p.userId !== user?.userId)
    const nameMatch = other?.fullName.toLowerCase().includes(searchTerm.toLowerCase())
    const titleMatch = c.title?.toLowerCase().includes(searchTerm.toLowerCase())
    return nameMatch || titleMatch
  })

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!messageText.trim() || !selectedConversationId) return

    const textToSend = messageText.trim()
    setMessageText('')

    try {
      await sendMessageMutation.mutateAsync({
        conversationId: selectedConversationId,
        content: textToSend,
      })
      refetchMessages()
      refetchConversations()
    } catch {
      // Restore text if failed
      setMessageText(textToSend)
    }
  }

  const handleSelectConversation = (convId: string) => {
    setSelectedConversationId(convId)
    setShowMobileChat(true)
  }

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header bar */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>
            Messages & Consultations
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
            Direct real-time communication with your assigned specialists and freelance professionals.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh Messages">
            <IconButton
              onClick={() => {
                refetchConversations()
                refetchMessages()
              }}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px' }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Button
            component={Link}
            to="/"
            variant="outlined"
            size="small"
            startIcon={<StorefrontOutlinedIcon />}
            sx={{
              borderRadius: '10px',
              borderColor: 'divider',
              color: 'text.primary',
              fontWeight: 700,
              fontSize: '0.8rem',
              '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
            }}
          >
            Explore Specialists
          </Button>
        </Box>
      </Box>

      {/* Main Chat Interface Card */}
      <Card
        sx={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          borderRadius: '16px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        {/* Left Sidebar: Conversations List */}
        <Box
          sx={{
            width: { xs: '100%', md: 340 },
            borderRight: '1px solid',
            borderColor: 'divider',
            display: { xs: showMobileChat ? 'none' : 'flex', md: 'flex' },
            flexDirection: 'column',
            bgcolor: theme => (theme.palette.mode === 'dark' ? '#0c1322' : '#f8fafc'),
          }}
        >
          {/* Search Box */}
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search specialists or chats..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  bgcolor: 'background.paper',
                  fontSize: '0.85rem',
                },
              }}
            />
          </Box>

          {/* Conversations Scroll Area */}
          <Box sx={{ flex: 1, overflowY: 'auto' }}>
            {isConversationsLoading ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <CircularProgress size={28} />
                <Typography sx={{ mt: 1.5, fontSize: '0.82rem', color: 'text.secondary' }}>
                  Loading your conversations...
                </Typography>
              </Box>
            ) : filteredConversations.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <ChatBubbleOutlineIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1, opacity: 0.5 }} />
                <Typography fontWeight={750} sx={{ color: 'text.primary', fontSize: '0.92rem', mb: 0.5 }}>
                  No active conversations
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem', mb: 2 }}>
                  Browse specialists on the marketplace and initiate a chat to discuss requirements.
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
              filteredConversations.map((conv: ConversationDto) => {
                const partner = conv.participants.find(p => p.userId !== user?.userId)
                const isSelected = conv.id === selectedConversationId
                const unread = conv.unreadCount > 0

                return (
                  <Box
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.8,
                      cursor: 'pointer',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      bgcolor: isSelected
                        ? theme => (theme.palette.mode === 'dark' ? 'rgba(168, 85, 247, 0.12)' : 'rgba(124, 58, 237, 0.08)')
                        : 'transparent',
                      borderLeft: isSelected ? '4px solid' : '4px solid transparent',
                      borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: theme =>
                          isSelected
                            ? theme.palette.mode === 'dark'
                              ? 'rgba(168, 85, 247, 0.18)'
                              : 'rgba(124, 58, 237, 0.12)'
                            : 'action.hover',
                      },
                    }}
                  >
                    <Badge
                      badgeContent={conv.unreadCount}
                      color="primary"
                      overlap="circular"
                    >
                      <Avatar
                        src={partner?.avatarUrl}
                        alt={partner?.fullName || 'Specialist'}
                        sx={{
                          width: 44,
                          height: 44,
                          bgcolor: 'primary.main',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                        }}
                      >
                        {partner?.fullName?.charAt(0) || 'S'}
                      </Avatar>
                    </Badge>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.3 }}>
                        <Typography
                          fontWeight={unread ? 800 : 700}
                          sx={{
                            fontSize: '0.88rem',
                            color: 'text.primary',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {partner?.fullName || conv.title || 'Specialist'}
                        </Typography>

                        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', flexShrink: 0 }}>
                          {formatTime(conv.lastMessage?.createdAt || conv.updatedAt || conv.createdAt)}
                        </Typography>
                      </Box>

                      <Typography
                        sx={{
                          fontSize: '0.78rem',
                          color: unread ? 'text.primary' : 'text.secondary',
                          fontWeight: unread ? 700 : 400,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {conv.lastMessage?.content || conv.title || 'Start conversation...'}
                      </Typography>
                    </Box>
                  </Box>
                )
              })
            )}
          </Box>
        </Box>

        {/* Right Panel: Chat Thread */}
        <Box
          sx={{
            flex: 1,
            display: { xs: showMobileChat ? 'flex' : 'none', md: 'flex' },
            flexDirection: 'column',
            bgcolor: 'background.paper',
          }}
        >
          {selectedConversation ? (
            <>
              {/* Active Chat Header */}
              <Box
                sx={{
                  p: 2,
                  px: 3,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#ffffff'),
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <IconButton
                    onClick={() => setShowMobileChat(false)}
                    sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 0.5 }}
                  >
                    <ArrowBackIcon />
                  </IconButton>

                  <Avatar
                    src={otherParticipant?.avatarUrl}
                    alt={otherParticipant?.fullName || 'Specialist'}
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: 'primary.main',
                      color: '#ffffff',
                      fontWeight: 800,
                    }}
                  >
                    {otherParticipant?.fullName?.charAt(0) || 'S'}
                  </Avatar>

                  <Box>
                    <Typography fontWeight={800} sx={{ fontSize: '0.96rem', color: 'text.primary' }}>
                      {otherParticipant?.fullName || 'Specialist'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 650 }}>
                      Verified Marketplace Specialist
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  {selectedConversation.serviceRequestId && (
                    <Button
                      component={Link}
                      to="/dashboard/requests"
                      variant="outlined"
                      size="small"
                      endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                      sx={{
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        borderColor: 'divider',
                      }}
                    >
                      View Booking
                    </Button>
                  )}
                </Box>
              </Box>

              {/* Message Bubbles Scroll Area */}
              <Box
                sx={{
                  flex: 1,
                  p: 3,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.8,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#090e17' : '#f8fafc'),
                }}
              >
                {isMessagesLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 'auto' }}>
                    <CircularProgress size={32} />
                  </Box>
                ) : messagesList.length === 0 ? (
                  <Box sx={{ my: 'auto', textAlign: 'center', p: 4 }}>
                    <ChatBubbleOutlineIcon sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.5, mb: 1 }} />
                    <Typography fontWeight={750} sx={{ color: 'text.primary', mb: 0.5 }}>
                      No messages yet
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem', maxWidth: 400, mx: 'auto' }}>
                      Send your initial inquiry, ask questions about timelines, or share details regarding your project requirements.
                    </Typography>
                  </Box>
                ) : (
                  messagesList.map((msg: MessageDto) => {
                    const isMyMessage = msg.senderId === user?.userId

                    return (
                      <Box
                        key={msg.id}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isMyMessage ? 'flex-end' : 'flex-start',
                          maxWidth: '75%',
                          alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                        }}
                      >
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: isMyMessage ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            bgcolor: isMyMessage
                              ? 'primary.main'
                              : theme => (theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff'),
                            color: isMyMessage ? '#ffffff' : 'text.primary',
                            border: '1px solid',
                            borderColor: isMyMessage
                              ? 'transparent'
                              : theme => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'divider'),
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                          }}
                        >
                          {!isMyMessage && (
                            <Typography
                              sx={{
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                color: '#38bdf8',
                                mb: 0.5,
                              }}
                            >
                              {msg.senderName}
                            </Typography>
                          )}

                          <Typography sx={{ fontSize: '0.9rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                            {msg.content}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.4, px: 0.5 }}>
                          <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary' }}>
                            {formatTime(msg.createdAt)}
                          </Typography>
                          {isMyMessage && (
                            <>
                              <DoneAllIcon
                                sx={{
                                  fontSize: 13,
                                  color: msg.isRead ? '#38bdf8' : 'text.secondary',
                                }}
                              />
                              <Tooltip title="Delete message">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  disabled={deleteMessageMutation.isPending}
                                  sx={{
                                    p: 0.2,
                                    ml: 0.5,
                                    color: 'text.secondary',
                                    opacity: 0.7,
                                    '&:hover': { color: '#fb7185', opacity: 1 },
                                  }}
                                >
                                  <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Box>
                      </Box>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </Box>

              {/* Message Compose Form */}
              <Box
                component="form"
                onSubmit={handleSendMessage}
                sx={{
                  p: 2,
                  px: 3,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#0c1322' : '#ffffff'),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <TextField
                  fullWidth
                  placeholder="Type your message to specialist..."
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                  size="small"
                  multiline
                  maxRows={4}
                  InputProps={{
                    sx: {
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      bgcolor: 'background.paper',
                    },
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!messageText.trim() || sendMessageMutation.isPending}
                  endIcon={sendMessageMutation.isPending ? <CircularProgress size={16} /> : <SendIcon />}
                  sx={{
                    borderRadius: '12px',
                    px: 3,
                    py: 1.1,
                    fontWeight: 750,
                    boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
                  }}
                >
                  Send
                </Button>
              </Box>
            </>
          ) : (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                p: 4,
                textAlign: 'center',
              }}
            >
              <ChatBubbleOutlineIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.4, mb: 2 }} />
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
                Select a conversation
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', maxWidth: 440 }}>
                Choose a specialist from the sidebar to review past discussions, discuss project scopes, or request a service estimate.
              </Typography>
            </Box>
          )}
        </Box>
      </Card>
    </Box>
  )
}

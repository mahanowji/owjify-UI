import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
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
  Pagination,
  Select,
  Snackbar,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tooltip,
} from '@mui/material'

import CloseIcon from '@mui/icons-material/Close'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import SendIcon from '@mui/icons-material/Send'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'

import { useAuth } from '../../auth/context/AuthContext'
import {
  useCustomerTickets,
  useCustomerTicketDetail,
  useCustomerCreateTicket,
  useCustomerAddTicketMessage,
  useCustomerDeleteTicketMessage,
  useCustomerReports,
} from '../hooks/useCustomer'
import type {
  TicketPriorityType,
  TicketStatusType,
  SupportTicketDto,
  SupportTicketMessageDto,
  ReportDto,
} from '../types/customer.types'

const priorityColorMap: Record<string, { bg: string; color: string; border: string }> = {
  Low: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
  1: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
  Normal: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  2: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  High: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  3: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  Urgent: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)' },
  4: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)' },
}

const statusColorMap: Record<string, { bg: string; color: string; border: string }> = {
  Open: { bg: 'rgba(250, 204, 21, 0.12)', color: '#facc15', border: 'rgba(250, 204, 21, 0.3)' },
  1: { bg: 'rgba(250, 204, 21, 0.12)', color: '#facc15', border: 'rgba(250, 204, 21, 0.3)' },
  InProgress: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  2: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  WaitingForUser: { bg: 'rgba(192, 132, 252, 0.12)', color: '#c084fc', border: 'rgba(192, 132, 252, 0.3)' },
  3: { bg: 'rgba(192, 132, 252, 0.12)', color: '#c084fc', border: 'rgba(192, 132, 252, 0.3)' },
  Resolved: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)' },
  4: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)' },
  Closed: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
  5: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
}

const reportStatusColorMap: Record<string, { bg: string; color: string; border: string; label: string }> = {
  Pending: { bg: 'rgba(250, 204, 21, 0.12)', color: '#facc15', border: 'rgba(250, 204, 21, 0.3)', label: 'Pending Review' },
  0: { bg: 'rgba(250, 204, 21, 0.12)', color: '#facc15', border: 'rgba(250, 204, 21, 0.3)', label: 'Pending Review' },
  UnderReview: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)', label: 'Under Review' },
  1: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)', label: 'Under Review' },
  Resolved: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)', label: 'Resolved / Action Taken' },
  2: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)', label: 'Resolved / Action Taken' },
  Rejected: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)', label: 'Rejected / No Violation' },
  3: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)', label: 'Rejected / No Violation' },
  Dismissed: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)', label: 'Dismissed' },
  4: { bg: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)', label: 'Dismissed' },
}

function getPriorityLabel(priority: TicketPriorityType): string {
  if (priority === 1 || priority === 'Low') return 'Low'
  if (priority === 2 || priority === 'Normal') return 'Normal'
  if (priority === 3 || priority === 'High') return 'High'
  if (priority === 4 || priority === 'Urgent') return 'Urgent'
  return String(priority)
}

function getStatusLabel(status: TicketStatusType): string {
  if (status === 'Open' || status === 1) return 'Open'
  if (status === 'InProgress' || status === 2) return 'In Progress'
  if (status === 'WaitingForUser' || status === 3) return 'Waiting User'
  if (status === 'Resolved' || status === 4) return 'Resolved'
  if (status === 'Closed' || status === 5) return 'Closed'
  return String(status)
}

function getTargetTypeLabel(type: string | number): string {
  if (type === 1 || type === 'Advertisement') return 'Advertisement'
  if (type === 2 || type === 'User') return 'Specialist / User'
  if (type === 3 || type === 'Message') return 'Direct Message'
  if (type === 4 || type === 'Review') return 'Review'
  if (type === 5 || type === 'Booking') return 'Order / Booking'
  return String(type || 'Ad/User')
}

export function CustomerSupportPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const currentUserId = user?.userId || (user as any)?.id

  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'reports' ? 'reports' : 'tickets'
  const [activeTab, setActiveTab] = useState<'tickets' | 'reports'>(initialTab)

  useEffect(() => {
    if (searchParams.get('tab') === 'reports') {
      setActiveTab('reports')
    }
  }, [searchParams])

  const handleTabChange = (_: React.SyntheticEvent, newValue: 'tickets' | 'reports') => {
    setActiveTab(newValue)
    setSearchParams(newValue === 'reports' ? { tab: 'reports' } : {})
  }

  // Tickets state
  const [ticketPage, setTicketPage] = useState(1)
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // New ticket modal
  const [openNewTicket, setOpenNewTicket] = useState(false)
  const [newSubject, setNewSubject] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newPriority, setNewPriority] = useState<TicketPriorityType>(2)

  const { data: ticketsData, isLoading: isLoadingTickets, refetch: refetchTickets } = useCustomerTickets({
    pageNumber: ticketPage,
    pageSize: 10,
  })

  const {
    data: ticketDetail,
    isLoading: isLoadingDetail,
    refetch: refetchTicketDetail,
  } = useCustomerTicketDetail(activeTicketId || undefined)

  const createTicketMutation = useCustomerCreateTicket()
  const addMessageMutation = useCustomerAddTicketMessage()
  const deleteMessageMutation = useCustomerDeleteTicketMessage()

  const ticketsList = ticketsData?.items || []
  const totalTicketsCount = ticketsData?.totalCount || ticketsList.length
  const totalTicketPages = ticketsData?.totalPages || Math.ceil(totalTicketsCount / 10) || 1

  // Reports state
  const [reportPage, setReportPage] = useState(1)
  const [selectedReport, setSelectedReport] = useState<ReportDto | null>(null)

  const { data: reportsData, isLoading: isLoadingReports } = useCustomerReports({
    pageNumber: reportPage,
    pageSize: 10,
  })

  const reportsList = reportsData?.items || []
  const totalReportsCount = reportsData?.totalCount || reportsList.length
  const totalReportPages = reportsData?.totalPages || Math.ceil(totalReportsCount / 10) || 1

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubject.trim() || !newDescription.trim()) return

    try {
      await createTicketMutation.mutateAsync({
        subject: newSubject.trim(),
        description: newDescription.trim(),
        priority: newPriority,
      })

      setOpenNewTicket(false)
      setNewSubject('')
      setNewDescription('')
      setToastMessage('Support ticket submitted successfully.')
      refetchTickets()
    } catch {
      setToastMessage('Failed to create ticket. Please try again.')
    }
  }

  const handleSendReply = async () => {
    if (!activeTicketId || !replyContent.trim()) return

    try {
      await addMessageMutation.mutateAsync({
        id: activeTicketId,
        content: replyContent.trim(),
      })

      setReplyContent('')
      await refetchTicketDetail()
      setToastMessage('Message sent successfully.')
    } catch {
      setToastMessage('Failed to send message.')
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    if (!activeTicketId) return

    try {
      await deleteMessageMutation.mutateAsync({
        ticketId: activeTicketId,
        messageId,
      })
      await refetchTicketDetail()
      setToastMessage('Message deleted successfully.')
    } catch {
      setToastMessage('Failed to delete message.')
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography
              variant="h4"
              fontWeight={850}
              sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
            >
              Support & Reports
            </Typography>

            <Chip
              label={`${totalTicketsCount} Tickets • ${totalReportsCount} Reports`}
              size="small"
              sx={{
                bgcolor: 'rgba(56, 189, 248, 0.12)',
                color: '#38bdf8',
                fontWeight: 700,
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}
            />
          </Box>

          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Open support tickets, track violation reports you submitted, and check official moderator replies.
          </Typography>
        </Box>

        {activeTab === 'tickets' && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenNewTicket(true)}
            sx={{
              fontWeight: 750,
              borderRadius: '10px',
              px: 2.5,
            }}
          >
            New Ticket
          </Button>
        )}
      </Box>

      {/* Navigation Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              fontWeight: 750,
              fontSize: '0.94rem',
              textTransform: 'none',
              minHeight: 48,
              mr: 2,
            },
          }}
        >
          <Tab
            value="tickets"
            label={`Support Tickets (${totalTicketsCount})`}
            icon={<SupportAgentOutlinedIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
          />
          <Tab
            value="reports"
            label={`My Violation Reports (${totalReportsCount})`}
            icon={<ReportProblemOutlinedIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {/* TAB 1: Support Tickets */}
      {activeTab === 'tickets' && (
        <TableContainer
          sx={{
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '16px',
            boxShadow: 'var(--card-shadow)',
            overflow: 'hidden',
          }}
        >
          {isLoadingTickets ? (
            <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress color="primary" />
            </Box>
          ) : ticketsList.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <SupportAgentOutlinedIcon
                sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.6 }}
              />
              <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
                No Support Tickets
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mt: 0.5, mb: 2 }}>
                Have questions or need assistance? Create a new support ticket.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => setOpenNewTicket(true)}
                sx={{ borderRadius: '10px', fontWeight: 750 }}
              >
                Submit Ticket
              </Button>
            </Box>
          ) : (
            <Table>
              <TableHead
                sx={{
                  bgcolor: theme =>
                    theme.palette.mode === 'dark' ? '#0c100d' : '#f0f4ee',
                }}
              >
                <TableRow>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>TICKET ID</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>SUBJECT</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>PRIORITY</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>CREATED AT</TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTION</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {ticketsList.map((ticket: SupportTicketDto) => {
                  const prioMeta =
                    priorityColorMap[String(ticket.priority)] || priorityColorMap.Normal

                  const statMeta =
                    statusColorMap[String(ticket.status)] || statusColorMap.Open

                  return (
                    <TableRow
                      key={ticket.id}
                      hover
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <TableCell>
                        <Typography
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 750,
                            fontSize: '0.86rem',
                            color: 'primary.main',
                          }}
                        >
                          {ticket.ticketNumber || `#${ticket.id.slice(0, 8)}`}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ maxWidth: 320 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'text.primary' }}>
                          {ticket.subject}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={getPriorityLabel(ticket.priority)}
                          size="small"
                          sx={{
                            bgcolor: prioMeta.bg,
                            color: prioMeta.color,
                            border: `1px solid ${prioMeta.border}`,
                            fontWeight: 700,
                            fontSize: '0.74rem',
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={getStatusLabel(ticket.status)}
                          size="small"
                          sx={{
                            bgcolor: statMeta.bg,
                            color: statMeta.color,
                            border: `1px solid ${statMeta.border}`,
                            fontWeight: 700,
                            fontSize: '0.74rem',
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setActiveTicketId(ticket.id)}
                          startIcon={<ForumOutlinedIcon />}
                          sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            borderColor: 'divider',
                            color: 'text.primary',
                            '&:hover': {
                              borderColor: '#38bdf8',
                              bgcolor: 'rgba(56, 189, 248, 0.08)',
                              color: '#38bdf8',
                            },
                          }}
                        >
                          Conversation
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}

          {totalTicketPages > 1 && (
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
              <Pagination count={totalTicketPages} page={ticketPage} onChange={(_, v) => setTicketPage(v)} color="primary" />
            </Box>
          )}
        </TableContainer>
      )}

      {/* TAB 2: Violation Reports & Moderator Replies */}
      {activeTab === 'reports' && (
        <TableContainer
          sx={{
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '16px',
            boxShadow: 'var(--card-shadow)',
            overflow: 'hidden',
          }}
        >
          {isLoadingReports ? (
            <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress color="primary" />
            </Box>
          ) : reportsList.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <ReportProblemOutlinedIcon
                sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.6 }}
              />
              <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
                No Violation Reports Submitted
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mt: 0.5, maxWidth: 500, mx: 'auto' }}>
                When you report an advertisement, inappropriate comment, or policy breach, your submitted reports and the operator's response will appear here.
              </Typography>
            </Box>
          ) : (
            <Table>
              <TableHead
                sx={{
                  bgcolor: theme =>
                    theme.palette.mode === 'dark' ? '#0c100d' : '#f0f4ee',
                }}
              >
                <TableRow>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>TARGET</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>REASON & DETAILS</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>MODERATOR RESPONSE</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>DATE</TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTION</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {reportsList.map((report: ReportDto) => {
                  const statMeta =
                    reportStatusColorMap[String(report.status)] || reportStatusColorMap.Pending

                  const hasModeratorNotes = Boolean(report.moderatorNotes && report.moderatorNotes.trim().length > 0)

                  return (
                    <TableRow
                      key={report.id}
                      hover
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ReportProblemOutlinedIcon sx={{ fontSize: 18, color: '#fb7185' }} />
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                              <Typography sx={{ fontWeight: 750, fontSize: '0.84rem', color: 'text.primary' }}>
                                {getTargetTypeLabel(report.targetType)}
                              </Typography>
                              {(report.targetType === 'Advertisement' ||
                                String(report.targetType) === '1' ||
                                String(report.targetType).toLowerCase() === 'advertisement') && (
                                <Tooltip title="View Advertisement" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => navigate(`/ad/${report.targetId}`)}
                                    sx={{ p: 0.3, color: '#38bdf8' }}
                                  >
                                    <OpenInNewIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                            <Typography
                              sx={{
                                fontFamily: 'monospace',
                                fontSize: '0.72rem',
                                color: 'text.secondary',
                                maxWidth: 160,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {report.targetTitle ? report.targetTitle : (report.targetId ? `#${report.targetId.slice(0, 8)}` : `#${report.id.slice(0, 8)}`)}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.86rem', color: 'text.primary' }}>
                          {report.reason}
                        </Typography>
                        {report.details && (
                          <Typography
                            sx={{
                              color: 'text.secondary',
                              fontSize: '0.78rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: 240,
                            }}
                          >
                            {report.details}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={statMeta.label}
                          size="small"
                          sx={{
                            bgcolor: statMeta.bg,
                            color: statMeta.color,
                            border: `1px solid ${statMeta.border}`,
                            fontWeight: 700,
                            fontSize: '0.74rem',
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ maxWidth: 280 }}>
                        {hasModeratorNotes ? (
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <CheckCircleOutlineIcon sx={{ fontSize: 16, color: '#34d399', mt: 0.3, flexShrink: 0 }} />
                            <Box>
                              <Typography
                                sx={{
                                  fontSize: '0.82rem',
                                  fontWeight: 700,
                                  color: 'text.primary',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: 220,
                                }}
                              >
                                {report.moderatorNotes}
                              </Typography>
                              <Typography sx={{ fontSize: '0.7rem', color: '#38bdf8' }}>
                                Replied by {report.assignedToUserName || 'Support Moderator'}
                              </Typography>
                            </Box>
                          </Box>
                        ) : (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <HourglassEmptyOutlinedIcon sx={{ fontSize: 15, color: '#facc15' }} />
                            <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontStyle: 'italic' }}>
                              Awaiting operator review
                            </Typography>
                          </Box>
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: '0.82rem', color: 'text.primary' }}>
                          {new Date(report.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setSelectedReport(report)}
                          startIcon={hasModeratorNotes ? <QuestionAnswerOutlinedIcon /> : <VisibilityOutlinedIcon />}
                          sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            borderColor: hasModeratorNotes ? 'rgba(52, 211, 153, 0.4)' : 'divider',
                            color: hasModeratorNotes ? '#34d399' : 'text.primary',
                            bgcolor: hasModeratorNotes ? 'rgba(52, 211, 153, 0.06)' : 'transparent',
                            '&:hover': {
                              borderColor: '#34d399',
                              bgcolor: 'rgba(52, 211, 153, 0.12)',
                            },
                          }}
                        >
                          {hasModeratorNotes ? 'View Reply' : 'Details'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}

          {totalReportPages > 1 && (
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
              <Pagination count={totalReportPages} page={reportPage} onChange={(_, v) => setReportPage(v)} color="primary" />
            </Box>
          )}
        </TableContainer>
      )}

      {/* Violation Report Details & Moderator Response Modal */}
      <Dialog
        open={!!selectedReport}
        onClose={() => setSelectedReport(null)}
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
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ReportProblemOutlinedIcon sx={{ color: '#fb7185' }} />
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Report Details & Moderation Reply
              </Typography>
              <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                Report ID: {selectedReport?.id}
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={() => setSelectedReport(null)} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Divider sx={{ borderColor: 'divider' }} />

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2.5 }}>
          {selectedReport && (
            <>
              {/* Status and target row */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Box>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 700 }}>
                    REPORTED ENTITY
                  </Typography>
                  <Typography sx={{ fontWeight: 750, color: 'text.primary', fontSize: '0.92rem' }}>
                    {getTargetTypeLabel(selectedReport.targetType)} #{selectedReport.targetId.slice(0, 10)}
                  </Typography>
                </Box>

                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 700, mb: 0.3 }}>
                    REPORT STATUS
                  </Typography>
                  {(() => {
                    const meta = reportStatusColorMap[String(selectedReport.status)] || reportStatusColorMap.Pending
                    return (
                      <Chip
                        label={meta.label}
                        size="small"
                        sx={{
                          bgcolor: meta.bg,
                          color: meta.color,
                          border: `1px solid ${meta.border}`,
                          fontWeight: 750,
                          fontSize: '0.74rem',
                        }}
                      />
                    )
                  })()}
                </Box>
              </Box>

              {/* Reported Advertisement Preview Box */}
              {(selectedReport.targetType === 'Advertisement' ||
                String(selectedReport.targetType) === '1' ||
                String(selectedReport.targetType).toLowerCase() === 'advertisement') && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: theme =>
                      theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.08)' : 'rgba(56, 189, 248, 0.05)',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CampaignOutlinedIcon sx={{ color: '#38bdf8', fontSize: 22 }} />
                      <Typography sx={{ fontWeight: 800, fontSize: '0.88rem', color: 'text.primary' }}>
                        Reported Advertisement
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      variant="contained"
                      color="primary"
                      onClick={() => navigate(`/ad/${selectedReport.targetId}`)}
                      startIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
                      sx={{
                        fontWeight: 750,
                        fontSize: '0.78rem',
                        textTransform: 'none',
                        borderRadius: '8px',
                        py: 0.5,
                        px: 1.8,
                      }}
                    >
                      View Advertisement
                    </Button>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    {selectedReport.targetImageUrl && (
                      <Box
                        component="img"
                        src={selectedReport.targetImageUrl}
                        alt={selectedReport.targetTitle || 'Ad Cover'}
                        sx={{
                          width: 76,
                          height: 76,
                          borderRadius: '8px',
                          objectFit: 'cover',
                          border: '1px solid',
                          borderColor: 'divider',
                          flexShrink: 0,
                        }}
                      />
                    )}

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 750, fontSize: '0.94rem', color: 'text.primary', mb: 0.5 }}>
                        {selectedReport.targetTitle || `Advertisement #${selectedReport.targetId.slice(0, 8)}`}
                      </Typography>

                      {selectedReport.targetSnippet && (
                        <Typography
                          sx={{
                            fontSize: '0.82rem',
                            color: 'text.secondary',
                            lineHeight: 1.45,
                            mb: 1,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {selectedReport.targetSnippet}
                        </Typography>
                      )}

                      {selectedReport.targetOwnerName && (
                        <Chip
                          label={`Specialist: ${selectedReport.targetOwnerName}`}
                          size="small"
                          sx={{ fontSize: '0.72rem', fontWeight: 650 }}
                        />
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* User Complaint Details */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  bgcolor: theme =>
                    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, color: 'text.secondary', mb: 0.5 }}>
                  REPORT REASON
                </Typography>
                <Typography sx={{ fontWeight: 750, fontSize: '0.95rem', color: 'text.primary', mb: 1 }}>
                  {selectedReport.reason}
                </Typography>

                <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, color: 'text.secondary', mb: 0.5 }}>
                  ADDITIONAL DETAILS PROVIDED
                </Typography>
                <Typography sx={{ fontSize: '0.88rem', color: 'text.primary', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {selectedReport.details || 'No additional details were provided.'}
                </Typography>

                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 1.5 }}>
                  Submitted on {new Date(selectedReport.createdAt).toLocaleString()}
                </Typography>
              </Box>

              {/* Official Moderator Response Card */}
              <Box>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 800, color: 'text.secondary', mb: 1, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Official Support & Moderator Response
                </Typography>

                {selectedReport.moderatorNotes && selectedReport.moderatorNotes.trim().length > 0 ? (
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      bgcolor: 'rgba(52, 211, 153, 0.08)',
                      border: '1px solid rgba(52, 211, 153, 0.35)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 20 }} />
                        <Typography sx={{ fontWeight: 800, color: '#34d399', fontSize: '0.92rem' }}>
                          Response from Moderation Team
                        </Typography>
                      </Box>

                      {selectedReport.assignedToUserName && (
                        <Chip
                          label={`Moderator: ${selectedReport.assignedToUserName}`}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(56, 189, 248, 0.12)',
                            color: '#38bdf8',
                            fontWeight: 700,
                            fontSize: '0.74rem',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                          }}
                        />
                      )}
                    </Box>

                    <Typography
                      sx={{
                        color: 'text.primary',
                        fontSize: '0.92rem',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                        fontWeight: 500,
                      }}
                    >
                      {selectedReport.moderatorNotes}
                    </Typography>

                    {selectedReport.resolvedAt && (
                      <Typography sx={{ color: 'text.secondary', fontSize: '0.74rem', mt: 1.5 }}>
                        Processed on {new Date(selectedReport.resolvedAt).toLocaleString()}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      bgcolor: 'rgba(250, 204, 21, 0.06)',
                      border: '1px solid rgba(250, 204, 21, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <HourglassEmptyOutlinedIcon sx={{ color: '#facc15', fontSize: 28, flexShrink: 0 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 750, fontSize: '0.9rem', color: 'text.primary' }}>
                        Under Review by Platform Support
                      </Typography>
                      <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', mt: 0.3 }}>
                        Your report has been queued for investigation. As soon as a moderator evaluates the evidence and takes action, their official note and decision will appear right here.
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setSelectedReport(null)}
            variant="contained"
            color="primary"
            sx={{ fontWeight: 750, borderRadius: '8px', px: 3 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Ticket Conversation Dialog */}
      <Dialog
        open={!!activeTicketId}
        onClose={() => setActiveTicketId(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
            height: '80vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <SupportAgentOutlinedIcon sx={{ color: '#38bdf8' }} />
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {ticketDetail?.subject || 'Support Ticket Thread'}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                {ticketDetail?.ticketNumber || activeTicketId}
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={() => setActiveTicketId(null)} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Divider sx={{ borderColor: 'divider' }} />

        <DialogContent
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {isLoadingDetail ? (
            <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress sx={{ color: '#38bdf8' }} />
            </Box>
          ) : !ticketDetail?.messages || ticketDetail.messages.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
              <Typography sx={{ fontSize: '0.9rem' }}>
                No message history in this ticket.
              </Typography>
            </Box>
          ) : (
            ticketDetail.messages.map((msg: SupportTicketMessageDto) => {
              const isMyMessage = Boolean(
                (currentUserId && msg.senderId && currentUserId.toLowerCase() === msg.senderId.toLowerCase()) ||
                (user?.fullName && msg.senderName && user.fullName.trim().toLowerCase() === msg.senderName.trim().toLowerCase())
              )

              return (
                <Box
                  key={msg.id}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 0.5,
                      alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        bgcolor: isMyMessage ? 'primary.main' : '#38bdf8',
                        color: '#ffffff',
                      }}
                    >
                      {msg.senderName?.charAt(0) || (isMyMessage ? 'U' : 'S')}
                    </Avatar>

                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'text.primary' }}>
                      {msg.senderName} {msg.isStaffReply && '(Support Staff)'}
                    </Typography>

                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>

                    {isMyMessage && (
                      <Tooltip title="Delete Message" arrow>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteMessage(msg.id)}
                          disabled={deleteMessageMutation.isPending}
                          sx={{
                            p: 0.3,
                            color: 'error.main',
                            '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' },
                          }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: '12px',
                      bgcolor: theme =>
                        isMyMessage
                          ? theme.palette.mode === 'dark'
                            ? 'rgba(168, 85, 247, 0.16)'
                            : 'rgba(124, 58, 237, 0.1)'
                          : theme.palette.mode === 'dark'
                            ? '#0f172a'
                            : '#f1f5f9',
                      border: '1px solid',
                      borderColor: theme =>
                        isMyMessage
                          ? theme.palette.mode === 'dark'
                            ? 'rgba(168, 85, 247, 0.35)'
                            : 'rgba(124, 58, 237, 0.25)'
                          : 'divider',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.88rem',
                        color: 'text.primary',
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.45,
                      }}
                    >
                      {msg.content}
                    </Typography>
                  </Box>
                </Box>
              )
            })
          )}
        </DialogContent>

        <Divider sx={{ borderColor: 'divider' }} />

        <DialogActions sx={{ p: 2, gap: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Type your message..."
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSendReply()
              }
            }}
            sx={{ bgcolor: 'background.paper' }}
          />

          <Button
            variant="contained"
            color="primary"
            onClick={handleSendReply}
            disabled={!replyContent.trim() || addMessageMutation.isPending}
            startIcon={<SendIcon />}
            sx={{ fontWeight: 750, borderRadius: '8px', px: 2.5 }}
          >
            Send
          </Button>
        </DialogActions>
      </Dialog>

      {/* New Support Ticket Modal */}
      <Dialog
        open={openNewTicket}
        onClose={() => setOpenNewTicket(false)}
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
        <DialogTitle sx={{ fontWeight: 800 }}>Create New Support Ticket</DialogTitle>
        <Box component="form" onSubmit={handleCreateTicket}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Subject *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Brief summary of your inquiry"
                value={newSubject}
                onChange={e => setNewSubject(e.target.value)}
                required
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Priority Level
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value as TicketPriorityType)}
                >
                  <MenuItem value={1}>Low</MenuItem>
                  <MenuItem value={2}>Normal</MenuItem>
                  <MenuItem value={3}>High</MenuItem>
                  <MenuItem value={4}>Urgent</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Description / Message *
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Explain the problem or question in detail..."
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                required
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenNewTicket(false)} sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={createTicketMutation.isPending}
              sx={{ fontWeight: 750, borderRadius: '8px', px: 3 }}
            >
              {createTicketMutation.isPending ? 'Submitting...' : 'Submit Ticket'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Snackbar */}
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

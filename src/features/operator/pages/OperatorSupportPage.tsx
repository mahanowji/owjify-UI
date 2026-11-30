import { useState } from 'react'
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
  InputAdornment,
  MenuItem,
  Pagination,
  Select,
  Snackbar,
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

import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined'
import SendIcon from '@mui/icons-material/Send'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'

import { useAuth } from '../../auth/context/AuthContext'
import {
  useOperatorTickets,
  useOperatorTicketDetail,
  useOperatorAddTicketMessage,
  useOperatorDeleteTicketMessage,
  useOperatorUpdateTicketStatus,
  useOperatorAssignTicket,
  useOperatorUnassignTicket,
} from '../hooks/useOperator'
import { useAdminUsers } from '../../admin/hooks/useAdmin'

import type {
  TicketPriorityType,
  TicketStatusType,
} from '../types/operator.types'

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

export function OperatorSupportPage() {
  const { user } = useAuth()
  const currentUserId = user?.userId || (user as any)?.id

  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [priorityFilter, setPriorityFilter] = useState<string>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  const [activeTicketId, setActiveTicketId] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Fetch operators list for the assignment dropdown
  const { data: operatorsData } = useAdminUsers({ role: 'Operator', pageSize: 100 })
  const assignTicketMutation = useOperatorAssignTicket()
  const unassignTicketMutation = useOperatorUnassignTicket()

  const statusParam =
    statusFilter === 'All'
      ? undefined
      : statusFilter === 'Open'
        ? 1
        : statusFilter === 'InProgress'
          ? 2
          : statusFilter === 'WaitingForUser'
            ? 3
            : statusFilter === 'Resolved'
              ? 4
              : 5

  const priorityParam =
    priorityFilter === 'All'
      ? undefined
      : priorityFilter === 'Low'
        ? 1
        : priorityFilter === 'Normal'
          ? 2
          : priorityFilter === 'High'
            ? 3
            : 4

  const {
    data: ticketsData,
    isLoading,
    refetch,
  } = useOperatorTickets({
    status: statusParam,
    priority: priorityParam,
    pageNumber: page,
    pageSize: 10,
  })

  const {
    data: ticketDetail,
    isLoading: isLoadingDetail,
    refetch: refetchTicketDetail,
  } = useOperatorTicketDetail(activeTicketId || undefined)

  const addMessageMutation = useOperatorAddTicketMessage()
  const deleteMessageMutation = useOperatorDeleteTicketMessage()
  const updateStatusMutation = useOperatorUpdateTicketStatus()

  const ticketsList = ticketsData?.items || []
  const totalCount = ticketsData?.totalCount || ticketsList.length
  const totalPages = ticketsData?.totalPages || Math.ceil(totalCount / 10) || 1

  const filteredTickets = searchTerm
    ? ticketsList.filter(
        t =>
          t.ticketNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.assignedOperatorName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : ticketsList

  // Handle assigning or unassigning ticket
  const handleAssignOperator = async (operatorId: string) => {
    if (!activeTicketId) return

    try {
      if (!operatorId) {
        await unassignTicketMutation.mutateAsync(activeTicketId)
        setToastMessage('Ticket successfully unassigned.')
      } else {
        await assignTicketMutation.mutateAsync({
          id: activeTicketId,
          request: { operatorId },
        })
        setToastMessage('Ticket successfully assigned.')
      }

      await Promise.all([refetch(), refetchTicketDetail()])
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to update ticket assignment.')
    }
  }

  const handleSendReply = async () => {
    if (!activeTicketId || !replyContent.trim()) return

    try {
      await addMessageMutation.mutateAsync({
        id: activeTicketId,
        request: { content: replyContent.trim() },
      })

      setReplyContent('')
      await refetchTicketDetail()
      setToastMessage('Reply sent to customer.')
    } catch {
      setToastMessage('Failed to send reply. Please try again.')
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
      setToastMessage('Ticket message deleted successfully.')
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to delete message.')
    }
  }

  const handleStatusChange = async (newStatus: TicketStatusType) => {
    if (!activeTicketId) return

    try {
      await updateStatusMutation.mutateAsync({
        id: activeTicketId,
        request: { status: newStatus },
      })

      await Promise.all([
        refetch(),
        refetchTicketDetail(),
      ])

      setToastMessage(`Ticket status updated to ${getStatusLabel(newStatus)}.`)
    } catch {
      setToastMessage('Failed to update ticket status.')
    }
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
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
            >
              Support Helpdesk
            </Typography>

            <Chip
              label={`${totalCount} Tickets`}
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
            Respond to inquiries, manage operational tickets, and triage customer requests.
          </Typography>
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: '100%', sm: 200 }, bgcolor: 'background.paper' }}
          />

          <FormControl size="small" sx={{ minWidth: 175 }}>
            <Select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              sx={{
                bgcolor: 'background.paper',
                height: 52,
                fontSize: '0.85rem',
              }}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Open">Open</MenuItem>
              <MenuItem value="InProgress">In Progress</MenuItem>
              <MenuItem value="WaitingForUser">Waiting User</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 175 }}>
            <Select
              value={priorityFilter}
              onChange={e => {
                setPriorityFilter(e.target.value)
                setPage(1)
              }}
              sx={{
                height: 52,
                fontSize: '0.85rem',
                bgcolor: 'background.paper',
                borderRadius: '8px',
                '& .MuiSelect-select': {
                  display: 'flex',
                  alignItems: 'center',
                  py: 0,
                },
              }}
            >
              <MenuItem value="All">All Priorities</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Normal">Normal</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Urgent">Urgent</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Tickets Table */}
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
        {isLoading ? (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress color="primary" />
          </Box>
        ) : filteredTickets.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <SupportAgentOutlinedIcon
              sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.6 }}
            />
            <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
              No Support Tickets Found
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mt: 0.5 }}>
              All tickets are currently resolved or match none of the active filters.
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
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>TICKET</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>CUSTOMER / USER</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>SUBJECT</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ASSIGNED TO</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>PRIORITY</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>CREATED</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredTickets.map(ticket => {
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

                    <TableCell>
                      <Typography sx={{ fontWeight: 650, fontSize: '0.88rem', color: 'text.primary' }}>
                        {ticket.userName || 'Anonymous User'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                        {ticket.userEmail}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ maxWidth: 280 }}>
                      <Typography
                        sx={{
                          fontWeight: 650,
                          fontSize: '0.88rem',
                          color: 'text.primary',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {ticket.subject}
                      </Typography>
                    </TableCell>

                    {/* Assigned Operator Column */}
                    <TableCell>
                      {ticket.assignedOperatorName ? (
                        <Chip
                          icon={<AssignmentIndOutlinedIcon sx={{ fontSize: '14px !important', color: '#38bdf8' }} />}
                          label={ticket.assignedOperatorName}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(56, 189, 248, 0.1)',
                            color: '#38bdf8',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            fontWeight: 700,
                            fontSize: '0.74rem',
                          }}
                        />
                      ) : (
                        <Chip
                          label="Unassigned"
                          size="small"
                          variant="outlined"
                          sx={{
                            color: 'text.secondary',
                            fontSize: '0.72rem',
                            borderColor: 'divider',
                            fontWeight: 600,
                          }}
                        />
                      )}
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
                      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                        {new Date(ticket.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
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
                        View Thread
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}

        {totalPages > 1 && (
          <Box
            sx={{
              p: 2.5,
              display: 'flex',
              justifyContent: 'center',
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) => setPage(value)}
              color="primary"
            />
          </Box>
        )}
      </TableContainer>

      {/* Ticket Thread Dialog */}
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
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <SupportAgentOutlinedIcon sx={{ color: '#38bdf8' }} />

            <Box>
              <Typography variant="h6" fontWeight={800}>
                {ticketDetail?.subject || 'Support Ticket Thread'}
              </Typography>

              <Typography
                sx={{
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                  fontFamily: 'monospace',
                }}
              >
                {ticketDetail?.ticketNumber || activeTicketId} • From: {ticketDetail?.userName} ({ticketDetail?.userEmail})
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexWrap: 'wrap' }}>
            {/* Operator Assignment Dropdown */}
            {ticketDetail && (
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <Select
                  value={ticketDetail.assignedOperatorId || ''}
                  displayEmpty
                  onChange={e => handleAssignOperator(e.target.value)}
                  disabled={assignTicketMutation.isPending || unassignTicketMutation.isPending}
                  sx={{
                    height: 36,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    borderRadius: '8px',
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    '& .MuiSelect-select': {
                      display: 'flex',
                      alignItems: 'center',
                      py: 0.8,
                    },
                  }}
                >
                  <MenuItem value="">
                    <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', fontStyle: 'italic' }}>
                      Unassigned (All Staff)
                    </Typography>
                  </MenuItem>
                  {operatorsData?.items?.map(op => (
                    <MenuItem key={op.id} value={op.id} sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                      {op.fullName || op.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {/* Status Dropdown */}
            {ticketDetail && (
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  value={ticketDetail.status}
                  onChange={e =>
                    handleStatusChange(e.target.value as TicketStatusType)
                  }
                  disabled={updateStatusMutation.isPending}
                  sx={{
                    height: 36,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    borderRadius: '8px',
                    color: 'text.primary',
                    '& .MuiSelect-select': {
                      display: 'flex',
                      alignItems: 'center',
                      py: 0.8,
                    },
                  }}
                >
                  <MenuItem value="Open">Open</MenuItem>
                  <MenuItem value="InProgress">In Progress</MenuItem>
                  <MenuItem value="WaitingForUser">Waiting User</MenuItem>
                  <MenuItem value="Resolved">Resolved</MenuItem>
                  <MenuItem value="Closed">Closed</MenuItem>
                </Select>
              </FormControl>
            )}

            <IconButton
              onClick={() => setActiveTicketId(null)}
              size="small"
              sx={{ color: 'text.secondary' }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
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
            ticketDetail.messages.map(msg => {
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
                    alignSelf: msg.isStaffReply ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    position: 'relative',
                    '&:hover .msg-delete-btn': {
                      opacity: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: msg.isStaffReply ? 'flex-end' : 'flex-start',
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        bgcolor: msg.isStaffReply ? 'primary.main' : '#38bdf8',
                        color: '#ffffff',
                      }}
                    >
                      {msg.senderName?.charAt(0) || (msg.isStaffReply ? 'S' : 'U')}
                    </Avatar>

                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'text.primary' }}>
                      {msg.senderName} {msg.isStaffReply && '(Staff / Operator)'}
                    </Typography>

                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>

                    {/* Delete message button - only on my own messages! */}
                    {isMyMessage && (
                      <Tooltip title="Delete Message" arrow>
                        <IconButton
                          size="small"
                          className="msg-delete-btn"
                          onClick={() => handleDeleteMessage(msg.id)}
                          disabled={deleteMessageMutation.isPending}
                          sx={{
                            opacity: 0,
                            transition: 'opacity 0.2s ease',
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
                        msg.isStaffReply
                          ? theme.palette.mode === 'dark'
                            ? 'rgba(168, 85, 247, 0.16)'
                            : 'rgba(124, 58, 237, 0.1)'
                          : theme.palette.mode === 'dark'
                            ? '#0f172a'
                            : '#f1f5f9',
                      border: '1px solid',
                      borderColor: theme =>
                        msg.isStaffReply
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
            placeholder="Type staff response to customer..."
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
            sx={{
              fontWeight: 750,
              borderRadius: '8px',
              px: 2.5,
              whiteSpace: 'nowrap',
            }}
          >
            Reply
          </Button>
        </DialogActions>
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

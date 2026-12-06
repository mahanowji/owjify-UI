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
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material'

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'

import { Link } from 'react-router-dom'
import { useCustomerRequests, useCancelServiceRequest } from '../hooks/useCustomer'
import type { ServiceRequestDto } from '../types/customer.types'

export function CustomerRequestsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [cancelTarget, setCancelTarget] = useState<ServiceRequestDto | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const { data: requestsData, isLoading, refetch } = useCustomerRequests()
  const cancelRequestMutation = useCancelServiceRequest()

  const requests: ServiceRequestDto[] = requestsData?.items || []

  const filteredRequests = requests.filter((req: ServiceRequestDto) => {
    if (statusFilter === 'All') return true
    if (statusFilter === 'Pending') return req.status === 'Pending' || req.status === 0
    if (statusFilter === 'Accepted') return req.status === 'Accepted' || req.status === 1
    if (statusFilter === 'InProgress') return req.status === 'InProgress' || req.status === 2
    if (statusFilter === 'Completed') return req.status === 'Completed' || req.status === 3
    if (statusFilter === 'Cancelled') return req.status === 'Cancelled' || req.status === 4
    if (statusFilter === 'Rejected') return req.status === 'Rejected' || req.status === 5
    return true
  })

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
          px: 1.5,
          py: 0.5,
          borderRadius: '8px',
          bgcolor: '#090e17',
          color: color,
          border: '1.5px solid',
          borderColor: border,
          fontWeight: 800,
          fontSize: '0.74rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.8,
          boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
        }}
      >
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: color }} />
        {label}
      </Box>
    )
  }

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return
    try {
      await cancelRequestMutation.mutateAsync({
        id: cancelTarget.id,
        reason: cancelReason.trim() || undefined,
      })
      setCancelTarget(null)
      setCancelReason('')
      refetch()
    } catch {
      // Handled
    }
  }

  return (
    <Box>
      {/* Top Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            My Service Bookings
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Track project milestones, communicate with specialists, and manage service requests.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Select
            size="small"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            sx={{
              borderRadius: '10px',
              bgcolor: 'background.paper',
              fontSize: '0.84rem',
              fontWeight: 700,
              minWidth: 140,
            }}
          >
            <MenuItem value="All">All Bookings</MenuItem>
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Accepted">Accepted</MenuItem>
            <MenuItem value="InProgress">In Progress</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="Cancelled">Cancelled</MenuItem>
          </Select>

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
            Hire Specialist
          </Button>
        </Box>
      </Box>

      {/* Requests List */}
      {isLoading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={36} />
          <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '0.9rem' }}>
            Loading your service requests...
          </Typography>
        </Box>
      ) : filteredRequests.length === 0 ? (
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
          <AssignmentOutlinedIcon sx={{ fontSize: 56, color: 'text.secondary', opacity: 0.4, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            No service bookings found
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', maxWidth: 440, mx: 'auto', mb: 3 }}>
            You haven't initiated any service requests yet. Browse certified specialists on the marketplace and book a customized project.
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {filteredRequests.map((req: ServiceRequestDto) => {
            const isCancellable = req.status === 'Pending' || req.status === 0 || req.status === 'Accepted' || req.status === 1

            return (
              <Card
                key={req.id}
                sx={{
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: 'var(--card-shadow)',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  {/* Header Row: Tracking number & Status badge */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                        <Typography
                          variant="h6"
                          fontWeight={850}
                          sx={{ color: 'text.primary', fontSize: '1.05rem', letterSpacing: '-0.01em' }}
                        >
                          {req.title}
                        </Typography>
                        <Chip
                          label={req.requestNumber}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 750,
                            fontSize: '0.72rem',
                            bgcolor: 'action.hover',
                            color: 'text.secondary',
                          }}
                        />
                      </Box>
                      {req.advertisementTitle && (
                        <Typography sx={{ fontSize: '0.8rem', color: 'primary.main', fontWeight: 650 }}>
                          Service: {req.advertisementTitle}
                        </Typography>
                      )}
                    </Box>

                    {getStatusBadge(req.status)}
                  </Box>

                  {/* Description */}
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6, mb: 3 }}>
                    {req.description}
                  </Typography>

                  <Divider sx={{ borderColor: 'divider', mb: 2.5 }} />

                  {/* Footer Grid: Specialist info + Project specs + Action buttons */}
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 2,
                    }}
                  >
                    {/* Specialist Profile Details */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        src={req.professionalAvatarUrl}
                        alt={req.professionalName}
                        sx={{
                          width: 44,
                          height: 44,
                          bgcolor: 'primary.main',
                          color: '#ffffff',
                          fontWeight: 800,
                        }}
                      >
                        {req.professionalName?.charAt(0) || 'P'}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: 'text.primary' }}>
                          {req.professionalName}
                        </Typography>
                        <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                          {req.professionalHeadline || 'Verified Specialist'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Meta Specs */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                      {req.budget && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                          <AttachMoneyOutlinedIcon sx={{ fontSize: 18, color: '#34d399' }} />
                          <Typography fontWeight={750} sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                            ${req.budget}
                          </Typography>
                        </Box>
                      )}

                      {req.location && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                          <LocationOnOutlinedIcon sx={{ fontSize: 18, color: '#38bdf8' }} />
                          <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                            {req.location}
                          </Typography>
                        </Box>
                      )}

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                        <CalendarMonthOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                          {new Date(req.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Actions */}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        component={Link}
                        to="/dashboard/chats"
                        variant="outlined"
                        size="small"
                        startIcon={<ChatOutlinedIcon />}
                        sx={{
                          borderRadius: '10px',
                          fontWeight: 750,
                          fontSize: '0.78rem',
                          borderColor: 'divider',
                          color: 'text.primary',
                          '&:hover': {
                            borderColor: 'primary.main',
                            color: 'primary.main',
                          },
                        }}
                      >
                        Chat Specialist
                      </Button>

                      {isCancellable && (
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          startIcon={<CancelOutlinedIcon />}
                          onClick={() => setCancelTarget(req)}
                          sx={{
                            borderRadius: '10px',
                            fontWeight: 750,
                            fontSize: '0.78rem',
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}

      {/* Cancel Request Dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Cancel Service Request?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.88rem', color: 'text.secondary', mb: 2 }}>
            Are you sure you want to cancel booking <strong>{cancelTarget?.requestNumber}</strong>? The specialist will be notified.
          </Typography>
          <TextField
            fullWidth
            label="Cancellation Reason (Optional)"
            placeholder="e.g. Project scope changed or timeline adjusted..."
            multiline
            rows={3}
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCancelTarget(null)} sx={{ color: 'text.secondary' }}>
            Keep Request
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmCancel}
            disabled={cancelRequestMutation.isPending}
            sx={{ borderRadius: '8px', fontWeight: 750 }}
          >
            {cancelRequestMutation.isPending ? <CircularProgress size={16} /> : 'Confirm Cancel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

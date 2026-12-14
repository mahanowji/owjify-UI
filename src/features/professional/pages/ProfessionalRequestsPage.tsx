import { useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  MenuItem,
  Select,
  Snackbar,
  Typography,
} from '@mui/material'

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import HighlightOffIcon from '@mui/icons-material/HighlightOff'
import DoneAllIcon from '@mui/icons-material/DoneAll'

import {
  useProfessionalRequests,
  useUpdateRequestStatus,
} from '../hooks/useProfessional'
import type { ServiceRequestDto } from '../types/professional.types'

function getRequestStatusBadge(status: any) {
  if (status === 'Accepted' || status === 1) {
    return (
      <Chip
        icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important', color: '#38bdf8' }} />}
        label="Accepted & In Progress"
        size="small"
        sx={{
          bgcolor: 'rgba(56, 189, 248, 0.12)',
          color: '#38bdf8',
          fontWeight: 750,
          border: '1px solid rgba(56, 189, 248, 0.3)',
        }}
      />
    )
  }

  if (status === 'Completed' || status === 2) {
    return (
      <Chip
        icon={<DoneAllIcon sx={{ fontSize: '14px !important', color: '#34d399' }} />}
        label="Completed"
        size="small"
        sx={{
          bgcolor: 'rgba(52, 211, 153, 0.12)',
          color: '#34d399',
          fontWeight: 750,
          border: '1px solid rgba(52, 211, 153, 0.3)',
        }}
      />
    )
  }

  if (status === 'Cancelled' || status === 'Declined' || status === 3 || status === 4) {
    return (
      <Chip
        icon={<HighlightOffIcon sx={{ fontSize: '14px !important', color: '#fb7185' }} />}
        label="Cancelled"
        size="small"
        sx={{
          bgcolor: 'rgba(251, 113, 133, 0.12)',
          color: '#fb7185',
          fontWeight: 750,
          border: '1px solid rgba(251, 113, 133, 0.3)',
        }}
      />
    )
  }

  return (
    <Chip
      icon={<HourglassEmptyOutlinedIcon sx={{ fontSize: '14px !important', color: '#fb923c' }} />}
      label="Pending Review"
      size="small"
      sx={{
        bgcolor: 'rgba(251, 146, 60, 0.12)',
        color: '#fb923c',
        fontWeight: 750,
        border: '1px solid rgba(251, 146, 60, 0.3)',
      }}
    />
  )
}

export function ProfessionalRequestsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const { data: requestsData, isLoading, refetch } = useProfessionalRequests()
  const updateStatusMutation = useUpdateRequestStatus()

  const rawRequests = Array.isArray(requestsData)
    ? requestsData
    : (requestsData as any)?.items || []

  const requests: ServiceRequestDto[] = rawRequests.filter((req: ServiceRequestDto) => {
    if (statusFilter === 'All') return true
    if (statusFilter === 'Pending') return req.status === 'Pending' || req.status === 0
    if (statusFilter === 'Accepted') return req.status === 'Accepted' || req.status === 1
    if (statusFilter === 'Completed') return req.status === 'Completed' || req.status === 2
    return true
  })

  const handleUpdateStatus = async (id: string, newStatus: number, statusLabel: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id, request: { newStatus } })
      setToastMessage(`Service booking marked as ${statusLabel}.`)
      refetch()
    } catch {
      setToastMessage('Failed to update booking status.')
    }
  }

  return (
    <Box>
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
              Client Service Bookings
            </Typography>

            <Chip
              label={`${rawRequests.length} Inquiries`}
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
            Review customer project inquiries, accept new job offers, and mark finished work.
          </Typography>
        </Box>

        <FormControl size="small" sx={{ minWidth: 170 }}>
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            sx={{ bgcolor: 'background.paper', borderRadius: '10px' }}
          >
            <MenuItem value="All">All Bookings</MenuItem>
            <MenuItem value="Pending">Pending Decision</MenuItem>
            <MenuItem value="Accepted">Accepted / Active</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {isLoading ? (
        <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress color="primary" />
        </Box>
      ) : requests.length === 0 ? (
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
          <AssignmentOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
          <Typography variant="h6" fontWeight={750} sx={{ color: 'text.primary', mb: 1 }}>
            No Service Bookings Found
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
            {statusFilter === 'All'
              ? 'You have not received any customer service requests yet. Make sure your advertisements are live!'
              : `No service bookings found matching the "${statusFilter}" filter.`}
          </Typography>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {requests.map(req => {
            const isPending = req.status === 'Pending' || req.status === 0
            const isAccepted = req.status === 'Accepted' || req.status === 1

            return (
              <Card
                key={req.id}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  p: 3,
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 2,
                    mb: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      src={req.customerAvatarUrl}
                      alt={req.customerName}
                      sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 800 }}
                    >
                      {req.customerName?.charAt(0) || 'C'}
                    </Avatar>

                    <Box>
                      <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', fontSize: '1.05rem' }}>
                        {req.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                        Requested by <strong>{req.customerName || 'Customer'}</strong> • {new Date(req.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {req.budget && req.budget > 0 && (
                      <Chip
                        label={`Budget: $${req.budget}`}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(56, 189, 248, 0.1)',
                          color: '#38bdf8',
                          fontWeight: 750,
                          border: '1px solid rgba(56, 189, 248, 0.3)',
                        }}
                      />
                    )}
                    {getRequestStatusBadge(req.status)}
                  </Box>
                </Box>

                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', lineHeight: 1.6, mb: 2.5 }}>
                  {req.description}
                </Typography>

                <Divider sx={{ mb: 2, borderColor: 'divider' }} />

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                  {isPending && (
                    <>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleUpdateStatus(req.id, 4, 'Declined')}
                        disabled={updateStatusMutation.isPending}
                        sx={{ fontWeight: 750, borderRadius: '8px' }}
                      >
                        Decline
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => handleUpdateStatus(req.id, 1, 'Accepted')}
                        disabled={updateStatusMutation.isPending}
                        sx={{ fontWeight: 750, borderRadius: '8px', px: 2.5 }}
                      >
                        Accept Booking
                      </Button>
                    </>
                  )}

                  {isAccepted && (
                    <Button
                      size="small"
                      variant="contained"
                      sx={{
                        bgcolor: '#34d399',
                        color: '#0f172a',
                        fontWeight: 800,
                        borderRadius: '8px',
                        '&:hover': { bgcolor: '#10b981' },
                      }}
                      onClick={() => handleUpdateStatus(req.id, 2, 'Completed')}
                      disabled={updateStatusMutation.isPending}
                    >
                      Mark Finished & Complete
                    </Button>
                  )}
                </Box>
              </Card>
            )
          })}
        </Box>
      )}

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

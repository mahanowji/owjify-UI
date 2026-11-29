import { useState } from 'react'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HighlightOffIcon from '@mui/icons-material/HighlightOff'
import CloseIcon from '@mui/icons-material/Close'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

import { useAdminVerifications, useReviewVerification } from '../hooks/useAdmin'
import type { ProfessionalVerificationDto } from '../types/admin.types'

export function AdminVerificationsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [selectedVerif, setSelectedVerif] = useState<ProfessionalVerificationDto | null>(null)
  const [actionType, setActionType] = useState<'Verified' | 'Rejected'>('Verified')
  const [reviewNotes, setReviewNotes] = useState('')
  const [openModal, setOpenModal] = useState(false)

  const { data, isLoading, refetch } = useAdminVerifications({
    status: statusFilter !== 'All' ? statusFilter : undefined,
    pageNumber: 1,
    pageSize: 20,
  })

  const reviewMutation = useReviewVerification()

  const handleOpenReview = (verif: ProfessionalVerificationDto, action: 'Verified' | 'Rejected') => {
    setSelectedVerif(verif)
    setActionType(action)
    setReviewNotes(action === 'Verified' ? 'Identity verified successfully.' : '')
    setOpenModal(true)
  }

  const handleConfirmReview = async () => {
    if (!selectedVerif) return

    await reviewMutation.mutateAsync({
      id: selectedVerif.id,
      request: {
        status: actionType === 'Verified' ? 2 : 3,
        reviewNotes: reviewNotes.trim() || undefined,
      },
    })

    setOpenModal(false)
    refetch()
  }

  return (
    <Box>
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            Professional Identity Verification
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
            Review official identification documents, trade licenses, and credentials for verified badges.
          </Typography>
        </Box>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            sx={{ bgcolor: 'background.paper' }}
          >
            <MenuItem value="All">All Requests</MenuItem>
            <MenuItem value="Pending">Pending Review</MenuItem>
            <MenuItem value="Verified">Verified / Approved</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
          </Select>
        </FormControl>
      </Box>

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
            <CircularProgress sx={{ color: '#8B5CF6' }} />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--text-primary)') }}>
              <TableRow>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>PROFESSIONAL</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>DOCUMENT TYPE</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>DOCUMENT FILE</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>SUBMITTED</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data?.items && data.items.length > 0 ? (
                data.items.map(v => (
                  <TableRow
                    key={v.id}
                    sx={{
                      '&:hover': { bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--hover-overlay)' : 'var(--hover-overlay)') },
                      borderColor: 'divider',
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontWeight: 750, color: 'text.primary', fontSize: '0.9rem' }}>
                        {v.professionalName}
                      </Typography>
                      <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                        Ref: {v.professionalProfileId.substring(0, 8)}...
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={v.documentType || 'Official ID'}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.06)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}
                      />
                    </TableCell>

                    <TableCell>
                      {v.documentUrl ? (
                        <Button
                          href={v.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="small"
                          endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                          sx={{ textTransform: 'none', color: '#38bdf8', fontSize: '0.82rem' }}
                        >
                          View Document
                        </Button>
                      ) : (
                        <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No URL provided</Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={v.status}
                        size="small"
                        sx={{
                          fontWeight: 750,
                          fontSize: '0.72rem',
                          bgcolor:
                            v.status === 'Verified'
                              ? 'rgba(139, 92, 246, 0.15)'
                              : v.status === 'Rejected'
                              ? 'rgba(251, 113, 133, 0.15)'
                              : 'rgba(250, 204, 21, 0.15)',
                          color:
                            v.status === 'Verified'
                              ? '#8B5CF6'
                              : v.status === 'Rejected'
                              ? '#fb7185'
                              : '#facc15',
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {new Date(v.submittedAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      {v.status === 'Pending' ? (
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleOpenReview(v, 'Verified')}
                            startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              bgcolor: '#8B5CF6',
                              color: '#FFFFFF',
                              fontWeight: 700,
                              fontSize: '0.76rem',
                              '&:hover': { bgcolor: '#A78BFA' },
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenReview(v, 'Rejected')}
                            startIcon={<HighlightOffIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              borderColor: '#fb7185',
                              color: '#fb7185',
                              fontSize: '0.76rem',
                              '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.1)', borderColor: '#fb7185' },
                            }}
                          >
                            Reject
                          </Button>
                        </Box>
                      ) : (
                        <Typography sx={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Reviewed: {v.reviewNotes || 'Completed'}
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: 'var(--text-muted)' }}>
                    No verification submissions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      {/* Review Dialog */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-control)',
            borderRadius: '16px',
            color: 'var(--text-primary)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            {actionType === 'Verified' ? 'Approve Verification' : 'Reject Verification'}
          </Typography>
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ color: 'var(--text-secondary)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.88rem', mb: 2 }}>
            Confirm verification decision for <strong style={{ color: 'var(--text-primary)' }}>{selectedVerif?.professionalName}</strong>.
          </Typography>

          <TextField
            label="Reviewer Notes / Feedback"
            placeholder="Add notes explaining the approval or reason for rejection..."
            multiline
            rows={3}
            fullWidth
            value={reviewNotes}
            onChange={e => setReviewNotes(e.target.value)}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenModal(false)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmReview}
            variant="contained"
            disabled={reviewMutation.isPending}
            sx={{
              bgcolor: actionType === 'Verified' ? '#8B5CF6' : '#fb7185',
              color: '#FFFFFF',
              fontWeight: 750,
              '&:hover': { bgcolor: actionType === 'Verified' ? '#A78BFA' : '#f43f5e' },
            }}
          >
            {reviewMutation.isPending ? <CircularProgress size={18} color="inherit" /> : `Confirm ${actionType}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

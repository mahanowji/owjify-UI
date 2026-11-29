import React, { useState } from 'react'
import {
  Alert,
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
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined'
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'

import { useAdminReports, useUpdateReportStatus } from '../hooks/useAdmin'
import type { ReportDto, ReportStatusType, ReportTargetType } from '../types/admin.types'

const statusColorMap: Record<string, { bg: string; color: string; border: string }> = {
  Pending: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  0: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  UnderReview: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  1: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  Resolved: { bg: 'rgba(139, 92, 246, 0.12)', color: '#8B5CF6', border: 'rgba(139, 92, 246, 0.3)' },
  2: { bg: 'rgba(139, 92, 246, 0.12)', color: '#8B5CF6', border: 'rgba(139, 92, 246, 0.3)' },
  Rejected: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)' },
  3: { bg: 'rgba(251, 113, 133, 0.12)', color: '#fb7185', border: 'rgba(251, 113, 133, 0.3)' },
}

function getStatusLabel(status: ReportStatusType): string {
  if (status === 0 || status === 'Pending') return 'Pending'
  if (status === 1 || status === 'UnderReview') return 'Under Review'
  if (status === 2 || status === 'Resolved') return 'Resolved'
  if (status === 3 || status === 'Rejected') return 'Rejected'
  return String(status)
}

function getTargetTypeLabel(targetType: ReportTargetType): { label: string; icon: React.ReactElement; color: string } {
  if (targetType === 1 || targetType === 'User') {
    return { label: 'User', icon: <PersonOutlineIcon fontSize="small" />, color: '#38bdf8' }
  }
  if (targetType === 2 || targetType === 'Professional') {
    return { label: 'Professional', icon: <EngineeringOutlinedIcon fontSize="small" />, color: '#8B5CF6' }
  }
  if (targetType === 3 || targetType === 'Advertisement') {
    return { label: 'Advertisement', icon: <CampaignOutlinedIcon fontSize="small" />, color: '#facc15' }
  }
  if (targetType === 4 || targetType === 'Message') {
    return { label: 'Message', icon: <ChatBubbleOutlineOutlinedIcon fontSize="small" />, color: '#c084fc' }
  }
  if (targetType === 5 || targetType === 'Review') {
    return { label: 'Review', icon: <RateReviewOutlinedIcon fontSize="small" />, color: '#fb7185' }
  }
  return { label: String(targetType), icon: <ReportProblemOutlinedIcon fontSize="small" />, color: '#94a3b8' }
}

export function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  // Review modal state
  const [selectedReport, setSelectedReport] = useState<ReportDto | null>(null)
  const [openModal, setOpenModal] = useState(false)
  const [moderatorNotes, setModeratorNotes] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const statusParam = statusFilter === 'All' ? undefined : (
    statusFilter === 'Pending' ? 0 :
    statusFilter === 'UnderReview' ? 1 :
    statusFilter === 'Resolved' ? 2 : 3
  )

  const targetTypeParam = targetTypeFilter === 'All' ? undefined : (
    targetTypeFilter === 'User' ? 1 :
    targetTypeFilter === 'Professional' ? 2 :
    targetTypeFilter === 'Advertisement' ? 3 :
    targetTypeFilter === 'Message' ? 4 : 5
  )

  const { data: reportsData, isLoading, refetch } = useAdminReports({
    status: statusParam,
    targetType: targetTypeParam,
    pageNumber: page,
    pageSize: 10,
  })

  const updateStatusMutation = useUpdateReportStatus()

  const reportsList = reportsData?.items || []
  const totalCount = reportsData?.totalCount || reportsList.length
  const totalPages = reportsData?.totalPages || Math.ceil(totalCount / 10) || 1

  // Filter client-side by search term if provided
  const filteredReports = searchTerm
    ? reportsList.filter(
        r =>
          r.reporterName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.targetId?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : reportsList

  const handleOpenReview = (report: ReportDto) => {
    setSelectedReport(report)
    setModeratorNotes(report.moderatorNotes || '')
    setOpenModal(true)
  }

  const handleApplyStatus = async (newStatus: ReportStatusType) => {
    if (!selectedReport) return

    try {
      await updateStatusMutation.mutateAsync({
        id: selectedReport.id,
        request: {
          status: newStatus,
          moderatorNotes: moderatorNotes.trim() || undefined,
        },
      })
      setToastMessage(`Report #${selectedReport.id.slice(0, 8)} updated to ${getStatusLabel(newStatus)}`)
      setOpenModal(false)
      refetch()
    } catch {
      setToastMessage('Failed to update report status. Please try again.')
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" fontWeight={800} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
              Reports Moderation
            </Typography>
            <Chip
              label={`${totalCount} Total`}
              size="small"
              sx={{
                bgcolor: 'rgba(251, 146, 60, 0.12)',
                color: '#fb923c',
                fontWeight: 700,
                border: '1px solid rgba(251, 146, 60, 0.3)',
              }}
            />
          </Box>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
            Review, investigate, and take action on user-submitted violation reports across the marketplace.
          </Typography>
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Search reports..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: '100%', sm: 220 }, bgcolor: 'background.paper' }}
          />

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              sx={{ bgcolor: 'background.paper' }}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="UnderReview">Under Review</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={targetTypeFilter}
              onChange={e => {
                setTargetTypeFilter(e.target.value)
                setPage(1)
              }}
              sx={{ bgcolor: 'background.paper' }}
            >
              <MenuItem value="All">All Target Types</MenuItem>
              <MenuItem value="User">User</MenuItem>
              <MenuItem value="Professional">Professional</MenuItem>
              <MenuItem value="Advertisement">Advertisement</MenuItem>
              <MenuItem value="Message">Message</MenuItem>
              <MenuItem value="Review">Review</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Reports Table */}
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
        ) : filteredReports.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <ReportProblemOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.6 }} />
            <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
              No Reports Found
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mt: 0.5 }}>
              There are currently no reports matching the selected filters.
            </Typography>
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--text-primary)') }}>
              <TableRow>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>TARGET</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>REPORTER</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>REASON & DETAILS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>SUBMITTED</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredReports.map(report => {
                const targetMeta = getTargetTypeLabel(report.targetType)
                const statusMeta = statusColorMap[String(report.status)] || statusColorMap['Pending']

                return (
                  <TableRow
                    key={report.id}
                    hover
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {/* Target Type */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          icon={targetMeta.icon}
                          label={targetMeta.label}
                          size="small"
                          sx={{
                            bgcolor: `${targetMeta.color}18`,
                            color: targetMeta.color,
                            fontWeight: 700,
                            border: `1px solid ${targetMeta.color}35`,
                            '& .MuiChip-icon': { color: 'inherit' },
                          }}
                        />
                        <Typography
                          sx={{
                            fontFamily: 'monospace',
                            fontSize: '0.74rem',
                            color: 'text.secondary',
                          }}
                        >
                          #{report.targetId ? report.targetId.slice(0, 8) : 'N/A'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Reporter */}
                    <TableCell>
                      <Typography sx={{ fontWeight: 650, fontSize: '0.88rem', color: 'text.primary' }}>
                        {report.reporterName || 'Anonymous'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                        ID: {report.reporterId ? report.reporterId.slice(0, 8) : 'N/A'}
                      </Typography>
                    </TableCell>

                    {/* Reason & Details */}
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography sx={{ fontWeight: 650, fontSize: '0.86rem', color: 'text.primary' }}>
                        {report.reason}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '0.78rem',
                          color: 'text.secondary',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.35,
                          mt: 0.3,
                        }}
                      >
                        {report.details}
                      </Typography>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        label={getStatusLabel(report.status)}
                        size="small"
                        sx={{
                          bgcolor: statusMeta.bg,
                          color: statusMeta.color,
                          border: `1px solid ${statusMeta.border}`,
                          fontWeight: 700,
                          fontSize: '0.75rem',
                        }}
                      />
                    </TableCell>

                    {/* Submitted Date */}
                    <TableCell>
                      <Typography sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                        {new Date(report.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                        {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenReview(report)}
                        startIcon={<VisibilityOutlinedIcon />}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          borderColor: 'divider',
                          color: 'text.primary',
                          '&:hover': {
                            borderColor: '#8B5CF6',
                            bgcolor: 'rgba(139, 92, 246, 0.08)',
                            color: '#8B5CF6',
                          },
                        }}
                      >
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) => setPage(value)}
              color="primary"
            />
          </Box>
        )}
      </TableContainer>

      {/* Review Dialog */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ReportProblemOutlinedIcon sx={{ color: '#fb923c' }} />
            <Typography variant="h6" fontWeight={800}>
              Report Case #{selectedReport?.id?.slice(0, 8)}
            </Typography>
          </Box>
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ borderColor: 'divider' }}>
          {selectedReport && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Target & Reporter Meta */}
              <Box
                sx={{
                  p: 2,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--bg-panel)'),
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Reported Target
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Chip
                      label={getTargetTypeLabel(selectedReport.targetType).label}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        bgcolor: `${getTargetTypeLabel(selectedReport.targetType).color}18`,
                        color: getTargetTypeLabel(selectedReport.targetType).color,
                      }}
                    />
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.primary' }}>
                      {selectedReport.targetId}
                    </Typography>
                  </Box>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Reporter
                  </Typography>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.primary', mt: 0.5 }}>
                    {selectedReport.reporterName || 'Anonymous'}
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                    ID: {selectedReport.reporterId}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Submitted Date
                  </Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: 'text.primary', mt: 0.5 }}>
                    {new Date(selectedReport.createdAt).toLocaleString()}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Current Status
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={getStatusLabel(selectedReport.status)}
                      size="small"
                      sx={{
                        bgcolor: (statusColorMap[String(selectedReport.status)] || statusColorMap['Pending']).bg,
                        color: (statusColorMap[String(selectedReport.status)] || statusColorMap['Pending']).color,
                        border: `1px solid ${(statusColorMap[String(selectedReport.status)] || statusColorMap['Pending']).border}`,
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              {/* Reported Reason & Details */}
              <Box>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', mb: 0.8 }}>
                  Violation Reason
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: 'text.primary', mb: 1.5 }}>
                  {selectedReport.reason}
                </Typography>

                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', mb: 0.8 }}>
                  Full Report Details
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-app)' : 'var(--bg-surface)'),
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography sx={{ fontSize: '0.9rem', color: 'text.primary', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                    {selectedReport.details || 'No additional details provided by reporter.'}
                  </Typography>
                </Box>
              </Box>

              {/* Moderator Notes */}
              <Box>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', mb: 0.8 }}>
                  Moderator Action & Investigation Notes
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Record internal notes, warnings sent to user, or justification for resolution/rejection..."
                  value={moderatorNotes}
                  onChange={e => setModeratorNotes(e.target.value)}
                  sx={{ bgcolor: 'background.paper' }}
                />
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => setOpenModal(false)} variant="text" sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={() => handleApplyStatus(1)} // Under Review
              disabled={updateStatusMutation.isPending}
              sx={{
                borderColor: '#38bdf8',
                color: '#38bdf8',
                fontWeight: 700,
                borderRadius: '8px',
                '&:hover': { bgcolor: 'rgba(56, 189, 248, 0.08)' },
              }}
            >
              Mark Under Review
            </Button>

            <Button
              variant="outlined"
              onClick={() => handleApplyStatus(3)} // Rejected
              disabled={updateStatusMutation.isPending}
              startIcon={<RemoveCircleOutlineIcon />}
              sx={{
                borderColor: '#fb7185',
                color: '#fb7185',
                fontWeight: 700,
                borderRadius: '8px',
                '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.08)' },
              }}
            >
              Reject / Dismiss
            </Button>

            <Button
              variant="contained"
              onClick={() => handleApplyStatus(2)} // Resolved
              disabled={updateStatusMutation.isPending}
              startIcon={<CheckCircleOutlineIcon />}
              sx={{
                bgcolor: '#8B5CF6',
                color: '#FFFFFF',
                fontWeight: 750,
                borderRadius: '8px',
                '&:hover': { bgcolor: '#A78BFA' },
              }}
            >
              Resolve Violation
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notification */}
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

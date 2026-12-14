import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  Tooltip,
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
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

import { marketplaceApi } from '../../marketplace/api/marketplaceApi'
import type { AdvertisementDetailDto } from '../../professional/types/professional.types'
import { useOperatorReports, useOperatorUpdateReportStatus } from '../hooks/useOperator'
import type { ReportDto, ReportStatusType, ReportTargetType } from '../types/operator.types'

const statusColorMap: Record<string, { bg: string; color: string; border: string }> = {
  Pending: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  0: { bg: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.3)' },
  UnderReview: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  1: { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
  Resolved: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)' },
  2: { bg: 'rgba(52, 211, 153, 0.12)', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)' },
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

function getTargetTypeIcon(type: ReportTargetType) {
  switch (type) {
    case 'User':
    case 1:
      return <PersonOutlineIcon fontSize="small" />
    case 'Professional':
    case 2:
      return <EngineeringOutlinedIcon fontSize="small" />
    case 'Advertisement':
    case 3:
      return <CampaignOutlinedIcon fontSize="small" />
    case 'Message':
    case 4:
      return <ChatBubbleOutlineOutlinedIcon fontSize="small" />
    case 'Review':
    case 5:
      return <RateReviewOutlinedIcon fontSize="small" />
    default:
      return <ReportProblemOutlinedIcon fontSize="small" />
  }
}

export function OperatorReportsPage() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  // Selected report for review modal
  const [selectedReport, setSelectedReport] = useState<ReportDto | null>(null)
  const [notes, setNotes] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [adPreview, setAdPreview] = useState<AdvertisementDetailDto | null>(null)
  const [loadingAd, setLoadingAd] = useState(false)

  const statusParam =
    statusFilter === 'All'
      ? undefined
      : statusFilter === 'Pending'
        ? 0
        : statusFilter === 'UnderReview'
          ? 1
          : statusFilter === 'Resolved'
            ? 2
            : 3

  const {
    data: reportsData,
    isLoading,
    refetch,
  } = useOperatorReports({
    status: statusParam,
    pageNumber: page,
    pageSize: 10,
  })

  const updateStatusMutation = useOperatorUpdateReportStatus()

  const reportsList = reportsData?.items || []
  const totalCount = reportsData?.totalCount || reportsList.length
  const totalPages = reportsData?.totalPages || Math.ceil(totalCount / 10) || 1

  const filteredReports = searchTerm
    ? reportsList.filter(
        r =>
          r.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.reporterName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.targetType?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    : reportsList

  const handleOpenModal = async (report: ReportDto) => {
    setSelectedReport(report)
    setNotes(report.moderatorNotes || '')
    setAdPreview(null)

    const isAd =
      report.targetType === 'Advertisement' ||
      report.targetType === 1 ||
      String(report.targetType).toLowerCase() === 'advertisement'

    if (isAd && report.targetId) {
      setLoadingAd(true)
      try {
        const res = await marketplaceApi.getAdvertisementById(report.targetId)
        setAdPreview(res.data?.data || (res.data as any))
      } catch (err) {
        console.error('Failed to load ad details', err)
      } finally {
        setLoadingAd(false)
      }
    }
  }

  const handleCloseModal = () => {
    setSelectedReport(null)
    setNotes('')
    setAdPreview(null)
  }

  const handleUpdateStatus = async (newStatus: ReportStatusType) => {
    if (!selectedReport) return

    try {
      await updateStatusMutation.mutateAsync({
        id: selectedReport.id,
        request: {
          status: newStatus,
          moderatorNotes: notes.trim() || undefined,
        },
      })

      setToastMessage(`Report status updated to ${getStatusLabel(newStatus)}.`)
      handleCloseModal()
      refetch()
    } catch {
      setToastMessage('Failed to update report status. Please try again.')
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
              Reports Moderation
            </Typography>

            <Chip
              label={`${totalCount} Reports`}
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
            Review user-submitted violation reports, inspect flagged entities, and apply moderation decisions.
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
              sx={{
                bgcolor: 'background.paper',
                height: 52,
                fontSize: '0.85rem',
              }}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="UnderReview">Under Review</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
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
            <CircularProgress color="primary" />
          </Box>
        ) : filteredReports.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <ReportProblemOutlinedIcon
              sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5, opacity: 0.6 }}
            />
            <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
              No Moderation Reports Found
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mt: 0.5 }}>
              There are no pending reports matching the selected filters.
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
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>REASON / DETAILS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>REPORTER</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>SUBMITTED</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredReports.map(report => {
                const statMeta =
                  statusColorMap[String(report.status)] || statusColorMap.Pending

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
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                        <Box sx={{ color: 'text.secondary', display: 'flex' }}>
                          {getTargetTypeIcon(report.targetType)}
                        </Box>
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>
                              {String(report.targetType)}
                            </Typography>
                            {(report.targetType === 'Advertisement' ||
                              report.targetType === 1 ||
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
                              fontSize: '0.72rem',
                              color: 'text.secondary',
                              fontFamily: 'monospace',
                              maxWidth: 180,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {report.targetTitle ? report.targetTitle : (report.targetId ? `ID: ${report.targetId.slice(0, 8)}...` : 'N/A')}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ maxWidth: 300 }}>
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
                        {report.reason}
                      </Typography>

                      {report.details && (
                        <Typography
                          sx={{
                            fontSize: '0.74rem',
                            color: 'text.secondary',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {report.details}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontWeight: 650, fontSize: '0.86rem', color: 'text.primary' }}>
                        {report.reporterName || 'Anonymous'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                        ID: {report.reporterId ? `${report.reporterId.slice(0, 8)}...` : 'N/A'}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={getStatusLabel(report.status)}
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
                        {new Date(report.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                        {new Date(report.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenModal(report)}
                        startIcon={<VisibilityOutlinedIcon />}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          borderColor: 'divider',
                          color: 'text.primary',
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'action.hover',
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

      {/* Review & Moderation Dialog */}
      <Dialog
        open={!!selectedReport}
        onClose={handleCloseModal}
        maxWidth="sm"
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
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <ReportProblemOutlinedIcon sx={{ color: '#fb923c' }} />
            <Typography variant="h6" fontWeight={800}>
              Review Violation Report
            </Typography>
          </Box>

          <IconButton onClick={handleCloseModal} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ py: 2 }}>
          {selectedReport && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Meta information */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  bgcolor: theme =>
                    theme.palette.mode === 'dark' ? '#0f172a' : '#f8fafc',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontWeight: 600 }}>
                    Reported Target
                  </Typography>
                  <Typography sx={{ fontSize: '0.88rem', fontWeight: 750 }}>
                    {String(selectedReport.targetType)}
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                    {selectedReport.targetId}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontWeight: 600 }}>
                    Current Status
                  </Typography>
                  <Chip
                    label={getStatusLabel(selectedReport.status)}
                    size="small"
                    sx={{
                      bgcolor: (statusColorMap[String(selectedReport.status)] || statusColorMap.Pending).bg,
                      color: (statusColorMap[String(selectedReport.status)] || statusColorMap.Pending).color,
                      fontWeight: 700,
                      mt: 0.5,
                    }}
                  />
                </Box>

                <Box sx={{ gridColumn: 'span 2' }}>
                  <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontWeight: 600 }}>
                    Reported By
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    {selectedReport.reporterName} (ID: {selectedReport.reporterId})
                  </Typography>
                </Box>
              </Box>

              {/* Reported Advertisement Preview Box */}
              {(selectedReport.targetType === 'Advertisement' ||
                selectedReport.targetType === 1 ||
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

                  {loadingAd ? (
                    <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
                      <CircularProgress size={24} sx={{ color: '#38bdf8' }} />
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                      <Box
                        component="img"
                        src={
                          adPreview?.primaryImageUrl ||
                          adPreview?.images?.[0]?.imageUrl ||
                          adPreview?.imageUrls?.[0] ||
                          selectedReport.targetImageUrl ||
                          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop'
                        }
                        alt={adPreview?.title || selectedReport.targetTitle || 'Ad Cover'}
                        onError={(e: any) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop'
                        }}
                        sx={{
                          width: 80,
                          height: 80,
                          borderRadius: '8px',
                          objectFit: 'cover',
                          border: '1px solid',
                          borderColor: 'divider',
                          flexShrink: 0,
                        }}
                      />

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 750, fontSize: '0.94rem', color: 'text.primary', mb: 0.5 }}>
                          {adPreview?.title || selectedReport.targetTitle || `Advertisement #${selectedReport.targetId.slice(0, 8)}`}
                        </Typography>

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
                          {adPreview?.description || selectedReport.targetSnippet || 'No description provided.'}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                          {(adPreview?.professionalName || selectedReport.targetOwnerName) && (
                            <Chip
                              label={`Specialist: ${adPreview?.professionalName || selectedReport.targetOwnerName}`}
                              size="small"
                              sx={{ fontSize: '0.72rem', fontWeight: 650 }}
                            />
                          )}
                          {adPreview?.price !== undefined && (
                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 750, color: 'primary.main' }}>
                              {adPreview.price > 0 ? `$${adPreview.price.toLocaleString()}` : 'Negotiable'}
                            </Typography>
                          )}
                          {adPreview?.categoryName && (
                            <Chip
                              label={adPreview.categoryName}
                              size="small"
                              variant="outlined"
                              sx={{ fontSize: '0.72rem' }}
                            />
                          )}
                        </Box>
                      </Box>
                    </Box>
                  )}
                </Box>
              )}

              {/* Reason & Details */}
              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>
                  Violation Reason
                </Typography>
                <Typography sx={{ fontSize: '0.92rem', fontWeight: 700, color: 'text.primary', mb: 1 }}>
                  {selectedReport.reason}
                </Typography>

                {selectedReport.details && (
                  <Box sx={{ p: 2, borderRadius: '10px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}>
                      {selectedReport.details}
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Moderation Notes */}
              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Resolution / Investigation Notes
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Describe action taken, investigation findings, or reason for dismissal..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  size="small"
                />
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, gap: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => handleUpdateStatus('UnderReview')}
            disabled={updateStatusMutation.isPending}
            sx={{
              borderColor: '#38bdf8',
              color: '#38bdf8',
              fontWeight: 700,
              '&:hover': { borderColor: '#38bdf8', bgcolor: 'rgba(56, 189, 248, 0.08)' },
            }}
          >
            Mark Under Review
          </Button>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              color="error"
              startIcon={<RemoveCircleOutlineIcon />}
              onClick={() => handleUpdateStatus('Rejected')}
              disabled={updateStatusMutation.isPending}
              sx={{ fontWeight: 700 }}
            >
              Dismiss / Reject
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleOutlineIcon />}
              onClick={() => handleUpdateStatus('Resolved')}
              disabled={updateStatusMutation.isPending}
              sx={{ fontWeight: 700 }}
            >
              Resolve Violation
            </Button>
          </Box>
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

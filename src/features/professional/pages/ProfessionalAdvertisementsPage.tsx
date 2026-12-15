import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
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
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'

import {
  useProfessionalAdvertisements,
  useCreateAdvertisement,
  useUpdateAdvertisement,
  useDeleteAdvertisement,
  useCategories,
} from '../hooks/useProfessional'
import { professionalApi } from '../api/professionalApi'
import type { AdvertisementDto, AdvertisementStatus } from '../types/professional.types'

function getStatusBadge(status: AdvertisementStatus) {
  // Solid, opaque high-contrast badges so background photo text never bleeds through
  if (status === 'Published' || status === 1) {
    return (
      <Chip
        icon={<CheckCircleOutlineIcon sx={{ fontSize: '15px !important', color: '#34d399' }} />}
        label="Published & Live"
        size="small"
        sx={{
          bgcolor: '#090e17',
          color: '#34d399',
          fontWeight: 800,
          border: '1.5px solid #10b981',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.75)',
        }}
      />
    )
  }

  if (status === 'PendingReview' || status === 4) {
    return (
      <Chip
        icon={<HourglassEmptyOutlinedIcon sx={{ fontSize: '15px !important', color: '#fb923c' }} />}
        label="Pending Support Approval"
        size="small"
        sx={{
          bgcolor: '#090e17',
          color: '#fb923c',
          fontWeight: 800,
          border: '1.5px solid #f97316',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.75)',
        }}
      />
    )
  }

  if (status === 'Rejected' || status === 5) {
    return (
      <Chip
        icon={<ErrorOutlineIcon sx={{ fontSize: '15px !important', color: '#fb7185' }} />}
        label="Rejected by Support"
        size="small"
        sx={{
          bgcolor: '#090e17',
          color: '#fb7185',
          fontWeight: 800,
          border: '1.5px solid #f43f5e',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.75)',
        }}
      />
    )
  }

  return (
    <Chip
      label="Draft"
      size="small"
      sx={{
        bgcolor: '#090e17',
        color: '#94a3b8',
        fontWeight: 800,
        border: '1.5px solid #64748b',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.75)',
      }}
    />
  )
}

function parsePriceType(val: any): number {
  if (typeof val === 'number') return val
  const s = String(val).toLowerCase()
  if (s === 'fixed' || s === '1') return 1
  if (s === 'hourly' || s === '2') return 2
  if (s === 'startingat' || s === '3') return 3
  if (s === 'negotiable' || s === '4') return 4
  return 1
}

function formatPriceType(priceType: any): string {
  const s = String(priceType).toLowerCase()
  if (priceType === 2 || s === 'hourly' || s === '2') return '/hr'
  if (priceType === 1 || s === 'fixed' || s === '1') return ' (Fixed)'
  if (priceType === 3 || s === 'startingat' || s === '3') return ' (Starting at)'
  if (priceType === 4 || s === 'negotiable' || s === '4') return ' (Negotiable)'
  return ' (Fixed)'
}

export function ProfessionalAdvertisementsPage() {
  const { data: ads = [], isLoading, refetch } = useProfessionalAdvertisements()
  const { data: categories = [] } = useCategories()

  const createAdMutation = useCreateAdvertisement()
  const updateAdMutation = useUpdateAdvertisement()
  const deleteAdMutation = useDeleteAdvertisement()

  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [openCreateModal, setOpenCreateModal] = useState(false)
  const [editingAd, setEditingAd] = useState<AdvertisementDto | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Create form state
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState<number | string>(50)
  const [priceType, setPriceType] = useState<number>(1)
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const [uploadProgressText, setUploadProgressText] = useState('')

  // Edit form state
  const [editTitle, setEditTitle] = useState('')
  const [editCategoryId, setEditCategoryId] = useState('')
  const [editPrice, setEditPrice] = useState<number | string>(50)
  const [editPriceType, setEditPriceType] = useState<number>(1)
  const [editLocation, setEditLocation] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editImageUrls, setEditImageUrls] = useState<string[]>([])
  const [isUploadingEditImages, setIsUploadingEditImages] = useState(false)
  const [editUploadProgressText, setEditUploadProgressText] = useState('')

  const handleCloseCreate = () => {
    setOpenCreateModal(false)
    setTitle('')
    setCategoryId('')
    setPrice(50)
    setPriceType(1)
    setLocation('')
    setDescription('')
    setImageUrls([])
    setIsUploadingImages(false)
    setUploadProgressText('')
  }

  const handleCloseEdit = () => {
    setEditingAd(null)
    setEditTitle('')
    setEditCategoryId('')
    setEditPrice(50)
    setEditPriceType(1)
    setEditLocation('')
    setEditDescription('')
    setEditImageUrls([])
    setIsUploadingEditImages(false)
    setEditUploadProgressText('')
  }

  const filteredAds = ads.filter((ad: AdvertisementDto) => {
    if (statusFilter === 'All') return true
    if (statusFilter === 'Published') return ad.status === 'Published' || ad.status === 1
    if (statusFilter === 'PendingReview') return ad.status === 'PendingReview' || ad.status === 4
    if (statusFilter === 'Rejected') return ad.status === 'Rejected' || ad.status === 5
    if (statusFilter === 'Draft') return ad.status === 'Draft' || ad.status === 0
    return true
  })

  // Multiple upload for Create Modal
  const handleMultipleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploadingImages(true)
    setUploadProgressText(`Uploading ${files.length} photo${files.length > 1 ? 's' : ''}...`)

    const uploadedList: string[] = []
    let failedCount = 0

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      try {
        setUploadProgressText(`Uploading ${i + 1} of ${files.length}...`)
        const res = await professionalApi.uploadFile(file, 'advertisements')
        const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
        if (uploadedUrl) {
          uploadedList.push(uploadedUrl)
        }
      } catch {
        failedCount++
      }
    }

    if (uploadedList.length > 0) {
      setImageUrls(prev => [...prev, ...uploadedList])
      setToastMessage(
        failedCount > 0
          ? `${uploadedList.length} photos uploaded. (${failedCount} failed)`
          : `${uploadedList.length} photo${uploadedList.length > 1 ? 's' : ''} added successfully.`
      )
    } else if (failedCount > 0) {
      setToastMessage('Failed to upload selected photos.')
    }

    setIsUploadingImages(false)
    setUploadProgressText('')
    e.target.value = ''
  }

  // Multiple upload for Edit Modal
  const handleMultipleEditImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploadingEditImages(true)
    setEditUploadProgressText(`Uploading ${files.length} photo${files.length > 1 ? 's' : ''}...`)

    const uploadedList: string[] = []
    let failedCount = 0

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      try {
        setEditUploadProgressText(`Uploading ${i + 1} of ${files.length}...`)
        const res = await professionalApi.uploadFile(file, 'advertisements')
        const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
        if (uploadedUrl) {
          uploadedList.push(uploadedUrl)
        }
      } catch {
        failedCount++
      }
    }

    if (uploadedList.length > 0) {
      setEditImageUrls(prev => [...prev, ...uploadedList])
      setToastMessage(
        failedCount > 0
          ? `${uploadedList.length} photos uploaded. (${failedCount} failed)`
          : `${uploadedList.length} photo${uploadedList.length > 1 ? 's' : ''} added successfully.`
      )
    } else if (failedCount > 0) {
      setToastMessage('Failed to upload selected photos.')
    }

    setIsUploadingEditImages(false)
    setEditUploadProgressText('')
    e.target.value = ''
  }

  const handleCreateAdvertisement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !categoryId || !description.trim()) {
      setToastMessage('Please complete all required fields.')
      return
    }

    try {
      await createAdMutation.mutateAsync({
        title: title.trim(),
        categoryId,
        price: Number(price) || 0,
        priceType,
        location: location.trim() || undefined,
        description: description.trim(),
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
      })

      handleCloseCreate()
      setToastMessage('Advertisement submitted! It is now under review by support.')
      refetch()
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to submit advertisement.')
    }
  }

  // Open Edit Modal (allowed for Published, Rejected, Draft; NOT PendingReview)
  const handleOpenEdit = (ad: AdvertisementDto) => {
    if (ad.status === 'PendingReview' || ad.status === 4) {
      setToastMessage('This advertisement is currently under support review and cannot be edited until reviewed.')
      return
    }

    setEditingAd(ad)
    setEditTitle(ad.title || '')
    setEditCategoryId(ad.categoryId || '')
    setEditPrice(ad.price || 0)
    setEditPriceType(parsePriceType(ad.priceType))
    setEditLocation(ad.location || '')
    setEditDescription(ad.description || '')
    const photos = (ad.imageUrls && Array.isArray(ad.imageUrls) && ad.imageUrls.length > 0)
      ? [...ad.imageUrls]
      : (ad.primaryImageUrl ? [ad.primaryImageUrl] : [])
    setEditImageUrls(photos)
  }

  const handleUpdateAdvertisement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAd) return
    if (!editTitle.trim() || !editCategoryId || !editDescription.trim()) {
      setToastMessage('Please complete all required fields.')
      return
    }

    try {
      await updateAdMutation.mutateAsync({
        id: editingAd.id,
        request: {
          title: editTitle.trim(),
          categoryId: editCategoryId,
          price: Number(editPrice) || 0,
          priceType: editPriceType,
          location: editLocation.trim() || undefined,
          description: editDescription.trim(),
          imageUrls: editImageUrls,
        },
      })

      handleCloseEdit()
      setToastMessage('Advertisement updated! It has been resubmitted to support operators for verification.')
      refetch()
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to update advertisement.')
    }
  }

  const handleDeleteAd = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this advertisement?')) return

    try {
      await deleteAdMutation.mutateAsync(id)
      setToastMessage('Advertisement deleted successfully.')
      refetch()
    } catch {
      setToastMessage('Failed to delete advertisement.')
    }
  }

  return (
    <Box>
      {/* Page Header */}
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
              fontWeight={850}
              sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
            >
              My Advertisements & Services
            </Typography>

            <Chip
              label={`${ads.length} Total`}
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
            Manage your service offerings, track approval statuses, and review support feedback.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 170 }}>
            <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              sx={{ bgcolor: 'background.paper', borderRadius: '10px' }}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Published">Published (Live)</MenuItem>
              <MenuItem value="PendingReview">Pending Approval</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
              <MenuItem value="Draft">Drafts</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenCreateModal(true)}
            sx={{
              fontWeight: 800,
              borderRadius: '10px',
              px: 2.5,
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
            }}
          >
            Post Advertisement
          </Button>
        </Box>
      </Box>

      {/* Info notice regarding moderation */}
      <Alert
        severity="info"
        sx={{
          mb: 4,
          borderRadius: '14px',
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.08)' : 'rgba(56, 189, 248, 0.06)'),
          border: '1px solid rgba(56, 189, 248, 0.25)',
          color: 'text.primary',
        }}
      >
        <Typography sx={{ fontSize: '0.86rem', fontWeight: 650 }}>
          <strong>Support Approval & Editing Rules:</strong> All newly submitted or edited advertisements are routed to our operations support team for verification. Advertisements currently under review (Pending Approval) are locked and cannot be edited until reviewed.
        </Typography>
      </Alert>

      {/* Advertisements Grid */}
      {isLoading ? (
        <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress color="primary" />
        </Box>
      ) : filteredAds.length === 0 ? (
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
          <Typography variant="h6" fontWeight={750} sx={{ color: 'text.primary', mb: 1 }}>
            No Advertisements Found
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 3 }}>
            {statusFilter === 'All'
              ? 'You have not posted any service advertisements yet.'
              : `No advertisements found matching the "${statusFilter}" filter.`}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenCreateModal(true)}
            sx={{ fontWeight: 750, borderRadius: '10px' }}
          >
            Create Your First Advertisement
          </Button>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
            gap: 3,
          }}
        >
          {filteredAds.map((ad: AdvertisementDto) => {
            const isPending = ad.status === 'PendingReview' || ad.status === 4

            return (
              <Card
                key={ad.id}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: 'var(--card-shadow)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: 'primary.main',
                  },
                }}
              >
                {/* Image Banner */}
                <Box sx={{ position: 'relative', height: 170, bgcolor: 'action.hover' }}>
                  <CardMedia
                    component="img"
                    height="170"
                    image={ad.primaryImageUrl || ad.imageUrls?.[0] || '/logo.png'}
                    alt={ad.title}
                    sx={{ objectFit: 'cover' }}
                  />

                  {/* Status badge with solid opaque background */}
                  <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
                    {getStatusBadge(ad.status)}
                  </Box>

                  {/* Photo counter chip with solid dark background */}
                  {ad.imageUrls && ad.imageUrls.length > 1 && (
                    <Chip
                      label={`${ad.imageUrls.length} Photos`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 10,
                        left: 10,
                        bgcolor: '#090e17',
                        color: '#ffffff',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        height: 22,
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.7)',
                      }}
                    />
                  )}
                </Box>

                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography sx={{ fontSize: '0.74rem', color: 'primary.main', fontWeight: 800, mb: 0.5, textTransform: 'uppercase' }}>
                    {ad.categoryName || 'Professional Service'}
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{
                      color: 'text.primary',
                      fontSize: '1.05rem',
                      mb: 1,
                      lineHeight: 1.3,
                    }}
                  >
                    {ad.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.84rem',
                      lineHeight: 1.5,
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {ad.description}
                  </Typography>

                  {/* If Rejected: Show Support Reason */}
                  {(ad.status === 'Rejected' || ad.status === 5) && ad.rejectionReason && (
                    <Box
                      sx={{
                        mb: 2,
                        p: 1.5,
                        borderRadius: '10px',
                        bgcolor: 'rgba(251, 113, 133, 0.1)',
                        border: '1px solid rgba(251, 113, 133, 0.25)',
                      }}
                    >
                      <Typography sx={{ fontSize: '0.76rem', fontWeight: 800, color: '#fb7185', mb: 0.3 }}>
                        Rejection Reason from Support:
                      </Typography>
                      <Typography sx={{ fontSize: '0.78rem', color: 'text.primary' }}>
                        {ad.rejectionReason}
                      </Typography>
                    </Box>
                  )}

                  {/* Meta details footer */}
                  <Box sx={{ mt: 'auto' }}>
                    <Divider sx={{ mb: 1.5, borderColor: 'divider' }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 600 }}>
                          PRICING
                        </Typography>
                        <Typography sx={{ fontWeight: 850, fontSize: '1.05rem', color: 'text.primary' }}>
                          ${ad.price}
                          <span style={{ fontSize: '0.74rem', color: 'gray', fontWeight: 500 }}>
                            {formatPriceType(ad.priceType)}
                          </span>
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {/* Edit Button: Active for Published / Rejected / Draft; Locked for PendingReview */}
                        {isPending ? (
                          <Tooltip title="Cannot edit while under support review. Your listing is currently locked." arrow>
                            <span>
                              <IconButton
                                size="small"
                                disabled
                                sx={{
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  borderRadius: '8px',
                                  color: 'text.disabled',
                                }}
                              >
                                <LockOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Edit advertisement (resubmits to support for review)" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenEdit(ad)}
                              sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: '8px',
                                color: 'primary.main',
                                '&:hover': { bgcolor: 'rgba(168, 85, 247, 0.1)', borderColor: 'primary.main' },
                              }}
                            >
                              <EditOutlinedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        )}

                        <Tooltip title="Delete advertisement" arrow>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteAd(ad.id)}
                            disabled={deleteAdMutation.isPending}
                            sx={{
                              color: 'error.main',
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)', borderColor: 'error.main' },
                            }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}

      {/* Post New Advertisement Modal */}
      <Dialog
        open={openCreateModal}
        onClose={handleCloseCreate}
        maxWidth="md"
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
        <DialogTitle sx={{ fontWeight: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight={850}>
              Post New Advertisement
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
              Your advertisement will be sent for review and published upon approval.
            </Typography>
          </Box>

          <IconButton onClick={handleCloseCreate} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleCreateAdvertisement}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Service Title *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Full-Stack Web Development & Cloud Architecture"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Category *
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={categoryId}
                    displayEmpty
                    onChange={e => setCategoryId(e.target.value)}
                    required
                  >
                    <MenuItem value="" disabled>
                      Select service category
                    </MenuItem>
                    {categories.map(c => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Pricing Model & Rate *
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    size="small"
                    type="number"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoneyIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ width: 140 }}
                  />

                  <FormControl size="small" sx={{ flex: 1 }}>
                    <Select
                      value={priceType}
                      onChange={e => setPriceType(Number(e.target.value))}
                    >
                      <MenuItem value={2}>Hourly Rate ($/hr)</MenuItem>
                      <MenuItem value={1}>Fixed Project Price</MenuItem>
                      <MenuItem value={3}>Starting At</MenuItem>
                      <MenuItem value={4}>Negotiable</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  City / Location (Optional)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Remote or Tehran, Iran"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnOutlinedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Photos Upload & Showcase */}
              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary' }}>
                    Showcase Photos ({imageUrls.length} uploaded)
                  </Typography>
                  {imageUrls.length > 0 && (
                    <Typography sx={{ fontSize: '0.74rem', color: 'primary.main', fontWeight: 700 }}>
                      ★ First image is the primary cover
                    </Typography>
                  )}
                </Box>

                <Box
                  component="label"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    border: '2px dashed',
                    borderColor: isUploadingImages ? 'primary.main' : 'divider',
                    borderRadius: '14px',
                    bgcolor: isUploadingImages ? 'rgba(168, 85, 247, 0.05)' : 'action.hover',
                    cursor: isUploadingImages ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'center',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'rgba(168, 85, 247, 0.04)',
                    },
                  }}
                >
                  <input
                    type="file"
                    hidden
                    multiple
                    accept="image/*"
                    disabled={isUploadingImages}
                    onChange={handleMultipleImagesUpload}
                  />

                  {isUploadingImages ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                      <CircularProgress size={22} color="primary" />
                      <Typography sx={{ fontSize: '0.86rem', fontWeight: 750, color: 'primary.main' }}>
                        {uploadProgressText || 'Uploading photos...'}
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <AddPhotoAlternateOutlinedIcon sx={{ fontSize: 34, color: 'primary.main', mb: 0.8 }} />
                      <Typography sx={{ fontSize: '0.88rem', fontWeight: 750, color: 'text.primary', mb: 0.3 }}>
                        Click to select and upload photos
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        You can select multiple photos at once (JPG, PNG, WebP)
                      </Typography>
                    </>
                  )}
                </Box>

                {imageUrls.length > 0 && (
                  <Box
                    sx={{
                      mt: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                      gap: 1.5,
                    }}
                  >
                    {imageUrls.map((url, idx) => (
                      <Box
                        key={`${url}-${idx}`}
                        sx={{
                          position: 'relative',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          height: 105,
                          border: '2px solid',
                          borderColor: idx === 0 ? 'primary.main' : 'divider',
                          bgcolor: 'action.hover',
                        }}
                      >
                        <img
                          src={url}
                          alt={`Uploaded photo ${idx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />

                        {idx === 0 ? (
                          <Chip
                            label="Cover"
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 6,
                              left: 6,
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              bgcolor: 'primary.main',
                              color: '#ffffff',
                            }}
                          />
                        ) : (
                          <Button
                            size="small"
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setImageUrls(prev => {
                                const copy = [...prev]
                                const [item] = copy.splice(idx, 1)
                                return [item, ...copy]
                              })
                            }}
                            sx={{
                              position: 'absolute',
                              top: 6,
                              left: 6,
                              minWidth: 0,
                              px: 0.9,
                              py: 0.2,
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              bgcolor: 'rgba(0,0,0,0.65)',
                              color: '#ffffff',
                              borderRadius: '6px',
                              backdropFilter: 'blur(4px)',
                              '&:hover': { bgcolor: 'primary.main' },
                            }}
                          >
                            Set Cover
                          </Button>
                        )}

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setImageUrls(prev => prev.filter((_, i) => i !== idx))
                          }}
                          sx={{
                            position: 'absolute',
                            top: 6,
                            right: 6,
                            bgcolor: 'rgba(239, 68, 68, 0.9)',
                            color: '#ffffff',
                            p: 0.4,
                            '&:hover': { bgcolor: '#dc2626' },
                          }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Service Description *
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  placeholder="Describe the scope of work, deliverables, and your technical competencies..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2.5, gap: 1 }}>
            <Button onClick={handleCloseCreate} sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={createAdMutation.isPending}
              sx={{ fontWeight: 800, borderRadius: '10px', px: 3.5 }}
            >
              {createAdMutation.isPending ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Edit Advertisement Modal */}
      <Dialog
        open={!!editingAd}
        onClose={handleCloseEdit}
        maxWidth="md"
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
        <DialogTitle sx={{ fontWeight: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight={850}>
              Edit Service Advertisement
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
              Modify details, photos, or pricing.
            </Typography>
          </Box>

          <IconButton onClick={handleCloseEdit} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleUpdateAdvertisement}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Alert
              severity="warning"
              sx={{
                borderRadius: '12px',
                bgcolor: 'rgba(251, 146, 60, 0.08)',
                border: '1px solid rgba(251, 146, 60, 0.3)',
                color: 'text.primary',
              }}
            >
              <Typography sx={{ fontSize: '0.84rem', fontWeight: 700 }}>
                ⚠️ Notice: Saving changes will automatically re-submit this advertisement to support operators for verification (Status will change to &quot;Pending Approval&quot;).
              </Typography>
            </Alert>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Service Title *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  required
                />
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Category *
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={editCategoryId}
                    displayEmpty
                    onChange={e => setEditCategoryId(e.target.value)}
                    required
                  >
                    {categories.map(c => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Pricing Model & Rate *
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    size="small"
                    type="number"
                    value={editPrice}
                    onChange={e => setEditPrice(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoneyIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ width: 140 }}
                  />

                  <FormControl size="small" sx={{ flex: 1 }}>
                    <Select
                      value={editPriceType}
                      onChange={e => setEditPriceType(Number(e.target.value))}
                    >
                      <MenuItem value={2}>Hourly Rate ($/hr)</MenuItem>
                      <MenuItem value={1}>Fixed Project Price</MenuItem>
                      <MenuItem value={3}>Starting At</MenuItem>
                      <MenuItem value={4}>Negotiable</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  City / Location (Optional)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  value={editLocation}
                  onChange={e => setEditLocation(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnOutlinedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Edit Photos Section */}
              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary' }}>
                    Showcase Photos ({editImageUrls.length} uploaded)
                  </Typography>
                  {editImageUrls.length > 0 && (
                    <Typography sx={{ fontSize: '0.74rem', color: 'primary.main', fontWeight: 700 }}>
                      ★ First image is the primary cover
                    </Typography>
                  )}
                </Box>

                <Box
                  component="label"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    border: '2px dashed',
                    borderColor: isUploadingEditImages ? 'primary.main' : 'divider',
                    borderRadius: '14px',
                    bgcolor: isUploadingEditImages ? 'rgba(168, 85, 247, 0.05)' : 'action.hover',
                    cursor: isUploadingEditImages ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'center',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'rgba(168, 85, 247, 0.04)',
                    },
                  }}
                >
                  <input
                    type="file"
                    hidden
                    multiple
                    accept="image/*"
                    disabled={isUploadingEditImages}
                    onChange={handleMultipleEditImagesUpload}
                  />

                  {isUploadingEditImages ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                      <CircularProgress size={22} color="primary" />
                      <Typography sx={{ fontSize: '0.86rem', fontWeight: 750, color: 'primary.main' }}>
                        {editUploadProgressText || 'Uploading photos...'}
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <AddPhotoAlternateOutlinedIcon sx={{ fontSize: 34, color: 'primary.main', mb: 0.8 }} />
                      <Typography sx={{ fontSize: '0.88rem', fontWeight: 750, color: 'text.primary', mb: 0.3 }}>
                        Click to add more photos
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        Select additional files to add to this listing
                      </Typography>
                    </>
                  )}
                </Box>

                {editImageUrls.length > 0 && (
                  <Box
                    sx={{
                      mt: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                      gap: 1.5,
                    }}
                  >
                    {editImageUrls.map((url, idx) => (
                      <Box
                        key={`${url}-${idx}`}
                        sx={{
                          position: 'relative',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          height: 105,
                          border: '2px solid',
                          borderColor: idx === 0 ? 'primary.main' : 'divider',
                          bgcolor: 'action.hover',
                        }}
                      >
                        <img
                          src={url}
                          alt={`Uploaded photo ${idx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />

                        {idx === 0 ? (
                          <Chip
                            label="Cover"
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 6,
                              left: 6,
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              bgcolor: 'primary.main',
                              color: '#ffffff',
                            }}
                          />
                        ) : (
                          <Button
                            size="small"
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setEditImageUrls(prev => {
                                const copy = [...prev]
                                const [item] = copy.splice(idx, 1)
                                return [item, ...copy]
                              })
                            }}
                            sx={{
                              position: 'absolute',
                              top: 6,
                              left: 6,
                              minWidth: 0,
                              px: 0.9,
                              py: 0.2,
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              bgcolor: 'rgba(0,0,0,0.65)',
                              color: '#ffffff',
                              borderRadius: '6px',
                              backdropFilter: 'blur(4px)',
                              '&:hover': { bgcolor: 'primary.main' },
                            }}
                          >
                            Set Cover
                          </Button>
                        )}

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setEditImageUrls(prev => prev.filter((_, i) => i !== idx))
                          }}
                          sx={{
                            position: 'absolute',
                            top: 6,
                            right: 6,
                            bgcolor: 'rgba(239, 68, 68, 0.9)',
                            color: '#ffffff',
                            p: 0.4,
                            '&:hover': { bgcolor: '#dc2626' },
                          }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Service Description *
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  required
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2.5, gap: 1 }}>
            <Button onClick={handleCloseEdit} sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={updateAdMutation.isPending}
              sx={{ fontWeight: 800, borderRadius: '10px', px: 3.5 }}
            >
              {updateAdMutation.isPending ? 'Saving & Submitting...' : 'Save & Submit for Review'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Toast Notification */}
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

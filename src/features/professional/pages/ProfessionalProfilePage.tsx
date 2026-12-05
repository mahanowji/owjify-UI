import React, { useState, useEffect } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardMedia,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material'

import CollectionsBookmarkOutlinedIcon from '@mui/icons-material/CollectionsBookmarkOutlined'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import WorkOutlineIcon from '@mui/icons-material/WorkOutline'
import CloseIcon from '@mui/icons-material/Close'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

import {
  useProfessionalProfile,
  useUpdateProfessionalProfile,
  useAddPortfolioItem,
  useDeletePortfolioItem,
} from '../hooks/useProfessional'
import { professionalApi } from '../api/professionalApi'
import type { PortfolioItemDto } from '../types/professional.types'

export function ProfessionalProfilePage() {
  const { data: profile, isLoading, refetch } = useProfessionalProfile()
  const updateProfileMutation = useUpdateProfessionalProfile()
  const addPortfolioMutation = useAddPortfolioItem()
  const deletePortfolioMutation = useDeletePortfolioItem()

  const [headline, setHeadline] = useState('')
  const [hourlyRate, setHourlyRate] = useState<number | string>(50)
  const [experienceYears, setExperienceYears] = useState<number | string>(3)
  const [biography, setBiography] = useState('')
  const [location, setLocation] = useState('')

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Portfolio modal
  const [openPortfolioModal, setOpenPortfolioModal] = useState(false)
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectUrl, setProjectUrl] = useState('')
  const [projectImageUrl, setProjectImageUrl] = useState('')
  const [isUploadingProjectImage, setIsUploadingProjectImage] = useState(false)

  const proProfile = profile?.professionalProfile

  useEffect(() => {
    if (proProfile) {
      setHeadline(proProfile.professionalHeadline || '')
      setHourlyRate(proProfile.hourlyRate ?? 50)
      setExperienceYears(proProfile.experienceYears ?? 3)
      setBiography(proProfile.biography || '')
      setLocation(proProfile.location || '')
    }
  }, [proProfile])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateProfileMutation.mutateAsync({
        professionalHeadline: headline.trim(),
        hourlyRate: Number(hourlyRate) || 0,
        experienceYears: Number(experienceYears) || 0,
        biography: biography.trim(),
        location: location.trim(),
      })
      setToastMessage('Profile updated successfully!')
      refetch()
    } catch {
      setToastMessage('Failed to update profile.')
    }
  }

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingProjectImage(true)
    try {
      const res = await professionalApi.uploadFile(file, 'portfolio')
      const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
      if (uploadedUrl) {
        setProjectImageUrl(uploadedUrl)
        setToastMessage('Portfolio image uploaded.')
      }
    } catch {
      setToastMessage('Failed to upload image.')
    } finally {
      setIsUploadingProjectImage(false)
    }
  }

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectTitle.trim()) {
      setToastMessage('Project title is required.')
      return
    }

    try {
      await addPortfolioMutation.mutateAsync({
        title: projectTitle.trim(),
        description: projectDescription.trim() || undefined,
        projectUrl: projectUrl.trim() || undefined,
        imageUrl: projectImageUrl.trim() || undefined,
      })

      setOpenPortfolioModal(false)
      setProjectTitle('')
      setProjectDescription('')
      setProjectUrl('')
      setProjectImageUrl('')
      setToastMessage('Portfolio item added successfully!')
      refetch()
    } catch {
      setToastMessage('Failed to add portfolio item.')
    }
  }

  const handleDeletePortfolio = async (id: string) => {
    if (!window.confirm('Delete this portfolio project?')) return

    try {
      await deletePortfolioMutation.mutateAsync(id)
      setToastMessage('Portfolio project deleted.')
      refetch()
    } catch {
      setToastMessage('Failed to delete portfolio project.')
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  const portfolioItems: PortfolioItemDto[] = (proProfile as any)?.portfolioItems || []

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em', mb: 0.5 }}>
          Professional Profile & Portfolio
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
          Showcase your expertise, set competitive hourly rates, and manage past project case studies.
        </Typography>
      </Box>

      {/* Grid: Profile Editor + Portfolio Showcase */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3.5 }}>
        {/* Profile Details Form */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3.5,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Avatar
              src={profile?.avatarUrl}
              alt={profile?.fullName || 'Specialist'}
              sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: '1.5rem', fontWeight: 800 }}
            >
              {profile?.fullName?.charAt(0) || 'P'}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                {profile?.fullName}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                {profile?.email}
              </Typography>
            </Box>
          </Box>

          <Box component="form" onSubmit={handleUpdateProfile} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Professional Headline *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Senior Full-Stack Engineer & Cloud Architect"
                value={headline}
                onChange={e => setHeadline(e.target.value)}
                required
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Standard Hourly Rate ($/hr)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  value={hourlyRate}
                  onChange={e => setHourlyRate(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoneyIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Years of Experience
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  value={experienceYears}
                  onChange={e => setExperienceYears(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <WorkOutlineIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Location / City
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Tehran, Iran / Remote"
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                About You & Biography
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Introduce yourself, your technical achievements, industry background, and client satisfaction focus..."
                value={biography}
                onChange={e => setBiography(e.target.value)}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={updateProfileMutation.isPending}
              sx={{
                fontWeight: 800,
                borderRadius: '10px',
                py: 1.2,
                mt: 1,
              }}
            >
              {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
            </Button>
          </Box>
        </Card>

        {/* Portfolio Showcase Card */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CollectionsBookmarkOutlinedIcon sx={{ color: '#38bdf8' }} />
                <Typography variant="h6" fontWeight={850} sx={{ color: 'text.primary' }}>
                  Portfolio Projects
                </Typography>
              </Box>

              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenPortfolioModal(true)}
                sx={{
                  fontWeight: 750,
                  borderRadius: '8px',
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                Add Project
              </Button>
            </Box>

            <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', mb: 3 }}>
              Demonstrate past work to potential clients by adding screenshots and live demonstration links.
            </Typography>

            {portfolioItems.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '0.86rem', color: 'text.secondary' }}>
                  No portfolio items added yet. Click &quot;Add Project&quot; above to showcase your work.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {portfolioItems.map(item => (
                  <Card
                    key={item.id}
                    sx={{
                      bgcolor: 'action.hover',
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      overflow: 'hidden',
                    }}
                  >
                    {item.imageUrl && (
                      <CardMedia
                        component="img"
                        sx={{ width: 100, height: 100, objectFit: 'cover' }}
                        image={item.imageUrl}
                        alt={item.title}
                      />
                    )}

                    <Box sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Typography variant="subtitle2" fontWeight={800} sx={{ color: 'text.primary' }}>
                          {item.title}
                        </Typography>

                        <IconButton
                          size="small"
                          onClick={() => handleDeletePortfolio(item.id)}
                          sx={{ color: 'error.main', p: 0.5 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      {item.description && (
                        <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', mt: 0.5 }}>
                          {item.description}
                        </Typography>
                      )}

                      {item.projectUrl && (
                        <Button
                          component="a"
                          href={item.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          size="small"
                          endIcon={<OpenInNewIcon sx={{ fontSize: '13px !important' }} />}
                          sx={{
                            mt: 'auto',
                            alignSelf: 'flex-start',
                            p: 0,
                            minWidth: 0,
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            color: '#38bdf8',
                            textTransform: 'none',
                          }}
                        >
                          View Live Project
                        </Button>
                      )}
                    </Box>
                  </Card>
                ))}
              </Box>
            )}
          </Card>
        </Box>
      </Box>

      {/* Add Portfolio Modal */}
      <Dialog
        open={openPortfolioModal}
        onClose={() => setOpenPortfolioModal(false)}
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
        <DialogTitle sx={{ fontWeight: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={850}>
            Add Portfolio Project
          </Typography>
          <IconButton onClick={() => setOpenPortfolioModal(false)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleAddPortfolio}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Project Title *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Next.js SaaS Platform Redesign"
                value={projectTitle}
                onChange={e => setProjectTitle(e.target.value)}
                required
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Live URL (Optional)
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="https://example.com"
                value={projectUrl}
                onChange={e => setProjectUrl(e.target.value)}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Project Screenshot / Showcase Image
              </Typography>

              {!projectImageUrl ? (
                <Box
                  component="label"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 2.5,
                    border: '2px dashed',
                    borderColor: 'divider',
                    borderRadius: '12px',
                    bgcolor: 'action.hover',
                    cursor: isUploadingProjectImage ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'center',
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    disabled={isUploadingProjectImage}
                    onChange={handleProjectImageUpload}
                  />

                  {isUploadingProjectImage ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} color="primary" />
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
                        Uploading screenshot...
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <PhotoCameraIcon sx={{ fontSize: 30, color: 'primary.main', mb: 0.5 }} />
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 750 }}>
                        Click to upload project screenshot
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                        PNG, JPG, WebP
                      </Typography>
                    </>
                  )}
                </Box>
              ) : (
                <Box
                  sx={{
                    position: 'relative',
                    height: 140,
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <img
                    src={projectImageUrl}
                    alt="Project preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => setProjectImageUrl('')}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(239, 68, 68, 0.9)',
                      color: '#ffffff',
                      p: 0.5,
                      '&:hover': { bgcolor: '#dc2626' },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </Box>

            <Box>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                Project Description
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Brief summary of the technologies used and challenges solved..."
                value={projectDescription}
                onChange={e => setProjectDescription(e.target.value)}
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenPortfolioModal(false)} sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={addPortfolioMutation.isPending}
              sx={{ fontWeight: 800, borderRadius: '10px', px: 3 }}
            >
              {addPortfolioMutation.isPending ? 'Adding...' : 'Add Project'}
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

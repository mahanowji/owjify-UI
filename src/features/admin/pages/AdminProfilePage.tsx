import React, { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material'

import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

import { useAdminProfile, useUpdateAdminProfile, useUpdateAvatar } from '../hooks/useAdmin'
import { useAuth } from '../../auth/context/AuthContext'
import { useChangePassword } from '../../auth/hooks/authHooks'
import { adminApi } from '../api/adminApi'
import { resolveMediaUrl } from '../../../lib/media'

export function AdminProfilePage() {
  const { user: authUser, refreshUserProfile, updateCachedUser } = useAuth()
  const { data: profileData, isLoading, refetch } = useAdminProfile()

  const updateProfileMutation = useUpdateAdminProfile()
  const updateAvatarMutation = useUpdateAvatar()
  const changePasswordMutation = useChangePassword()

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Profile Form State
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [location, setLocation] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)

  // Notification Toast
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  })

  // Synchronize state when profile data arrives
  useEffect(() => {
    if (profileData) {
      setFullName(profileData.fullName || '')
      setPhoneNumber(profileData.phoneNumber || '')
      setLocation(profileData.location || '')
      setBio(profileData.bio || '')
      setAvatarUrl(resolveMediaUrl(profileData.avatarUrl) || '')
    } else if (authUser) {
      setFullName(authUser.fullName || '')
      setPhoneNumber(authUser.phoneNumber || '')
      setAvatarUrl(resolveMediaUrl(authUser.avatarUrl) || '')
    }
  }, [profileData, authUser])

  // Profile update handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setToast({ open: true, message: 'Full name cannot be empty.', severity: 'error' })
      return
    }

    try {
      await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        location: location.trim() || undefined,
        bio: bio.trim() || undefined,
        avatarUrl: avatarUrl.trim() || undefined,
      })
      setToast({ open: true, message: 'Profile details updated successfully.', severity: 'success' })
      refetch()
    } catch {
      setToast({ open: true, message: 'Failed to update profile. Please try again.', severity: 'error' })
    }
  }

  // Avatar upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setToast({ open: true, message: 'Please select a valid image file.', severity: 'error' })
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ open: true, message: 'Image size must be 5 MB or less.', severity: 'error' })
      e.target.value = ''
      return
    }

    setIsUploadingAvatar(true)
    try {
      const res = await adminApi.uploadFile(file, 'avatars')
      const payload = res.data?.data as { fileUrl?: string; url?: string } | undefined
      const uploadedUrl = payload?.fileUrl || payload?.url || (res.data as any)?.fileUrl || (res.data as any)?.url

      if (!uploadedUrl) {
        throw new Error('The upload response did not contain a file URL.')
      }

      // Show the new image immediately, then persist it as the administrator avatar.
      const displayUrl = resolveMediaUrl(uploadedUrl) || uploadedUrl
      setAvatarUrl(displayUrl)
      await updateAvatarMutation.mutateAsync(uploadedUrl)
      updateCachedUser({ avatarUrl: uploadedUrl })
      await Promise.all([refetch(), refreshUserProfile()])
      setToast({ open: true, message: 'Profile photo uploaded and updated!', severity: 'success' })
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to upload photo. Please check server connection.'
      setToast({ open: true, message, severity: 'error' })
    } finally {
      setIsUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Password change handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword) {
      setToast({ open: true, message: 'Please enter your current password.', severity: 'error' })
      return
    }
    if (newPassword.length < 6) {
      setToast({ open: true, message: 'New password must be at least 6 characters long.', severity: 'error' })
      return
    }
    if (newPassword !== confirmPassword) {
      setToast({ open: true, message: 'New passwords do not match.', severity: 'error' })
      return
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      })
      setToast({ open: true, message: 'Password changed successfully.', severity: 'success' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0] ||
        'Failed to change password. Please verify your current password.'
      setToast({ open: true, message: errorMsg, severity: 'error' })
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress sx={{ color: '#8B5CF6' }} />
      </Box>
    )
  }

  const currentEmail = profileData?.email || authUser?.email || 'admin@owjify.com'
  const currentRole = profileData?.accountType || authUser?.accountType || 'Admin'

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
          Admin Profile Settings
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Manage your administrator profile details, avatar credentials, and account security.
        </Typography>
      </Box>

      {/* Main Grid Container */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '340px 1fr' }, gap: 3 }}>
        {/* Left Column: Profile Card & Avatar */}
        <Box>
          <Card
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'var(--card-shadow)',
              overflow: 'hidden',
              textAlign: 'center',
              p: 3,
            }}
          >
            {/* Avatar with Upload Badge */}
            <Box sx={{ position: 'relative', display: 'inline-block', mx: 'auto', mb: 2 }}>
              <Avatar
                src={avatarUrl}
                alt={fullName || 'Admin'}
                sx={{
                  width: 110,
                  height: 110,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#8B5CF6' : '#6D28D9'),
                  color: '#FFFFFF',
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(139, 92, 246, 0.25)',
                  border: '3px solid',
                  borderColor: 'background.paper',
                }}
              >
                {fullName?.charAt(0) || 'A'}
              </Avatar>

              <IconButton
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
                sx={{
                  position: 'absolute',
                  bottom: 2,
                  right: 2,
                  bgcolor: '#8B5CF6',
                  color: '#FFFFFF',
                  border: '2px solid',
                  borderColor: 'background.paper',
                  p: 0.8,
                  '&:hover': { bgcolor: '#A78BFA' },
                }}
              >
                {isUploadingAvatar ? (
                  <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                ) : (
                  <PhotoCameraIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </Box>

            <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
              {fullName || 'Administrator'}
            </Typography>

            <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 2 }}>
              {currentEmail}
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3 }}>
              <Chip
                label={String(currentRole).toUpperCase()}
                size="small"
                sx={{
                  bgcolor: 'rgba(251, 113, 133, 0.12)',
                  color: '#fb7185',
                  fontWeight: 800,
                  border: '1px solid rgba(251, 113, 133, 0.3)',
                }}
              />

              <Chip
                icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#8B5CF6' }} />}
                label="Verified"
                size="small"
                sx={{
                  bgcolor: 'rgba(139, 92, 246, 0.12)',
                  color: '#8B5CF6',
                  fontWeight: 700,
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                }}
              />
            </Box>

            <Divider sx={{ my: 2, borderColor: 'divider' }} />

            {/* Quick Summary Meta */}
            <Box sx={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                <EmailOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography sx={{ fontSize: '0.84rem', color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentEmail}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                <PhoneOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                  {phoneNumber || 'No phone set'}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                <LocationOnOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography sx={{ fontSize: '0.84rem', color: 'text.primary' }}>
                  {location || 'Location not specified'}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                <SecurityOutlinedIcon sx={{ fontSize: 18, color: '#8B5CF6' }} />
                <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                  Full Platform Authority
                </Typography>
              </Box>
            </Box>
          </Card>
        </Box>

        {/* Right Column: Edit Profile & Security Forms */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Section 1: Edit Profile Information */}
          <Card
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'var(--card-shadow)',
              p: 3.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              <PersonOutlineIcon sx={{ color: '#8B5CF6' }} />
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Personal Information
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSaveProfile}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Full Name *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Email Address (Read-only)
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={currentEmail}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Phone Number
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="+98 912 345 6789"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    City / Location
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Tehran, Iran"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationOnOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Bio / Administrative Notes
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Write a brief bio or role description..."
                  />
                </Box>

                <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Avatar Image URL (Optional Direct Link)
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={avatarUrl}
                    onChange={e => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={updateProfileMutation.isPending}
                  sx={{
                    bgcolor: '#8B5CF6',
                    color: '#FFFFFF',
                    fontWeight: 750,
                    borderRadius: '10px',
                    px: 3.5,
                    py: 1,
                    '&:hover': { bgcolor: '#A78BFA' },
                  }}
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </Box>
            </Box>
          </Card>

          {/* Section 2: Security & Password */}
          <Card
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'var(--card-shadow)',
              p: 3.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              <LockOutlinedIcon sx={{ color: '#38bdf8' }} />
              <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary' }}>
                Account Security & Password
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleChangePassword}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
                <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Current Password *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowCurrentPw(prev => !prev)} edge="end" size="small">
                            {showCurrentPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    New Password *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowNewPw(prev => !prev)} edge="end" size="small">
                            {showNewPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Confirm New Password *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type={showNewPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                  />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  type="submit"
                  variant="outlined"
                  disabled={changePasswordMutation.isPending}
                  sx={{
                    borderColor: '#38bdf8',
                    color: '#38bdf8',
                    fontWeight: 750,
                    borderRadius: '10px',
                    px: 3.5,
                    py: 1,
                    '&:hover': {
                      borderColor: '#38bdf8',
                      bgcolor: 'rgba(56, 189, 248, 0.08)',
                    },
                  }}
                >
                  {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                </Button>
              </Box>
            </Box>
          </Card>
        </Box>
      </Box>

      {/* Snackbar Alert */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast(prev => ({ ...prev, open: false }))}
          severity={toast.severity}
          sx={{ width: '100%', borderRadius: '10px' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

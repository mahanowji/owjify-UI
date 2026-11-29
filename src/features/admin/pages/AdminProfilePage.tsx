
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

export function AdminProfilePage() {
  const auth = useAuth() as any
  const authUser = auth?.user
  const refreshUserProfile = auth?.refreshUserProfile
  const { data: profileData, isLoading, refetch } = useAdminProfile()

  // Helper to safely update cached auth user without requiring AuthContext modifications
  const updateCachedUser = (fields: Record<string, any>) => {
    if (typeof auth?.updateUser === 'function') {
      auth.updateUser(fields)
    }
    try {
      const storage = localStorage.getItem('accessToken') ? localStorage : sessionStorage
      const raw = storage.getItem('user')
      if (raw) {
        storage.setItem('user', JSON.stringify({ ...JSON.parse(raw), ...fields }))
      }
    } catch {}
  }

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
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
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
      setAvatarUrl(profileData.avatarUrl || '')
    } else if (authUser) {
      setFullName(authUser.fullName || '')
      setPhoneNumber(authUser.phoneNumber || '')
      setAvatarUrl(authUser.avatarUrl || '')
    }
  }, [profileData, authUser])

  // Profile update handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setToast({ open: true, message: 'Full name cannot be empty.', severity: 'error' })
      return
    }

    const payload = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim() || undefined,
      location: location.trim() || undefined,
      bio: bio.trim() || undefined,
      avatarUrl: avatarUrl.trim() || undefined,
    }

    try {
      await updateProfileMutation.mutateAsync(payload)

      // Update name and avatar in top navbar and sidebar instantly without page reload
      updateCachedUser({
        fullName: payload.fullName,
        avatarUrl: payload.avatarUrl,
        phoneNumber: payload.phoneNumber,
        location: payload.location,
        bio: payload.bio,
      })

      setToast({ open: true, message: 'Profile details updated successfully.', severity: 'success' })
      refetch()
      refreshUserProfile?.()
    } catch (err: any) {
      console.error('Update profile error:', err)

      // Fallback: If network error (e.g. backend server is offline during frontend testing),
      // keep the UI responsive and save the user data locally so admin work is not blocked.
      const isNetworkError = !err?.response && (err?.code === 'ERR_NETWORK' || err?.message?.includes('Network Error'))
      if (isNetworkError) {
        updateCachedUser({
          fullName: payload.fullName,
          avatarUrl: payload.avatarUrl,
          phoneNumber: payload.phoneNumber,
          location: payload.location,
          bio: payload.bio,
        })
        setToast({
          open: true,
          message: 'Profile updated locally. (Note: Backend server at localhost:7121 is currently offline).',
          severity: 'warning',
        })
        return
      }

      // Detailed backend error extraction
      const data = err?.response?.data
      let errorMsg = ''

      if (data?.errors) {
        if (Array.isArray(data.errors) && data.errors.length > 0) {
          errorMsg = data.errors[0]
        } else if (typeof data.errors === 'object') {
          const first = Object.values(data.errors).flat()[0]
          if (first) errorMsg = String(first)
        }
      }

      if (!errorMsg && data?.message) {
        errorMsg = data.message
      } else if (!errorMsg && data?.title) {
        errorMsg = data.title
      } else if (!errorMsg && err?.message) {
        errorMsg = err.message
      }

      setToast({
        open: true,
        message: errorMsg || 'Failed to update profile. Please verify backend connection and try again.',
        severity: 'error',
      })
    }
  }

  // Avatar upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingAvatar(true)
    try {
      const res = await adminApi.uploadFile(file, 'avatars')
      const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl)
        await updateAvatarMutation.mutateAsync(uploadedUrl)

        // Update avatar in navbar and sidebar immediately without page reload
        updateCachedUser({ avatarUrl: uploadedUrl })

        setToast({ open: true, message: 'Profile photo uploaded and updated!', severity: 'success' })
        refetch()
        refreshUserProfile?.()
      } else {
        setToast({ open: true, message: 'Uploaded file URL was not returned by server.', severity: 'error' })
      }
    } catch (err: any) {
      console.error('Upload avatar error:', err)
      const isNetworkError = !err?.response && (err?.code === 'ERR_NETWORK' || err?.message?.includes('Network Error'))
      if (isNetworkError) {
        const localPreviewUrl = URL.createObjectURL(file)
        setAvatarUrl(localPreviewUrl)
        updateCachedUser({ avatarUrl: localPreviewUrl })
        setToast({
          open: true,
          message: 'Avatar updated locally for preview. (Note: Backend server is currently offline).',
          severity: 'warning',
        })
      } else {
        const errorMsg =
          err?.response?.data?.message ||
          err?.response?.data?.errors?.[0] ||
          err?.message ||
          'Failed to upload photo. Please check server connection.'
        setToast({ open: true, message: errorMsg, severity: 'error' })
      }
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
        <CircularProgress color="primary" />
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
                  bgcolor: theme => (theme.palette.mode === 'dark' ? '#a855f7' : '#7c3aed'),
                  color: '#ffffff',
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(168, 85, 247, 0.3)',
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
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  border: '2px solid',
                  borderColor: 'background.paper',
                  p: 0.8,
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
              >
                {isUploadingAvatar ? (
                  <CircularProgress size={16} sx={{ color: '#ffffff' }} />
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
                icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#38bdf8' }} />}
                label="Verified"
                size="small"
                sx={{
                  bgcolor: 'rgba(56, 189, 248, 0.12)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  border: '1px solid rgba(56, 189, 248, 0.3)',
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
                <SecurityOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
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
              <PersonOutlineIcon sx={{ color: 'primary.main' }} />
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
                  color="primary"
                  disabled={updateProfileMutation.isPending}
                  sx={{
                    fontWeight: 750,
                    borderRadius: '10px',
                    px: 3.5,
                    py: 1,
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

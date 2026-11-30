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
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

import {
  useCustomerProfile,
  useCustomerUpdateProfile,
  useCustomerUpdateAvatar,
} from '../hooks/useCustomer'
import { customerApi } from '../api/customerApi'
import { useAuth } from '../../auth/context/AuthContext'
import { useChangePassword } from '../../auth/hooks/authHooks'

export function CustomerProfilePage() {
  const auth = useAuth() as any
  const authUser = auth?.user
  const refreshUserProfile = auth?.refreshUserProfile
  const { data: profileData, isLoading, refetch } = useCustomerProfile()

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

  const updateProfileMutation = useCustomerUpdateProfile()
  const updateAvatarMutation = useCustomerUpdateAvatar()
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

      updateCachedUser({
        fullName: payload.fullName,
        avatarUrl: payload.avatarUrl,
        phoneNumber: payload.phoneNumber,
        location: payload.location,
        bio: payload.bio,
      })

      setToast({ open: true, message: 'Profile updated successfully.', severity: 'success' })
      refetch()
      refreshUserProfile?.()
    } catch (err: any) {
      setToast({
        open: true,
        message: err?.response?.data?.message || 'Failed to update profile.',
        severity: 'error',
      })
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingAvatar(true)
    try {
      const res = await customerApi.uploadFile(file, 'avatars')
      const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl)
        await updateAvatarMutation.mutateAsync(uploadedUrl)
        updateCachedUser({ avatarUrl: uploadedUrl })
        setToast({ open: true, message: 'Avatar image updated!', severity: 'success' })
        refetch()
        refreshUserProfile?.()
      }
    } catch (err: any) {
      setToast({
        open: true,
        message: err?.response?.data?.message || 'Failed to upload photo.',
        severity: 'error',
      })
    } finally {
      setIsUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword) {
      setToast({ open: true, message: 'Please enter current password.', severity: 'error' })
      return
    }
    if (newPassword.length < 6) {
      setToast({ open: true, message: 'New password must be at least 6 characters.', severity: 'error' })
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
      setToast({
        open: true,
        message: err?.response?.data?.message || 'Failed to change password.',
        severity: 'error',
      })
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  const currentEmail = profileData?.email || authUser?.email || ''

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
          My Account & Profile
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Manage your personal details, profile picture, and login credentials.
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '340px 1fr' }, gap: 3 }}>
        {/* Profile Card */}
        <Box>
          <Card
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'var(--card-shadow)',
              textAlign: 'center',
              p: 3,
            }}
          >
            <Box sx={{ position: 'relative', display: 'inline-block', mx: 'auto', mb: 2 }}>
              <Avatar
                src={avatarUrl}
                alt={fullName || 'User'}
                sx={{
                  width: 110,
                  height: 110,
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  border: '3px solid',
                  borderColor: 'background.paper',
                }}
              >
                {fullName?.charAt(0) || 'U'}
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
              {fullName || 'Client'}
            </Typography>

            <Typography sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 2 }}>
              {currentEmail}
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3 }}>
              <Chip
                label="CLIENT ACCOUNT"
                size="small"
                sx={{
                  bgcolor: 'rgba(56, 189, 248, 0.12)',
                  color: '#38bdf8',
                  fontWeight: 800,
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                }}
              />

              <Chip
                icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#34d399' }} />}
                label="Active"
                size="small"
                sx={{
                  bgcolor: 'rgba(52, 211, 153, 0.12)',
                  color: '#34d399',
                  fontWeight: 700,
                  border: '1px solid rgba(52, 211, 153, 0.3)',
                }}
              />
            </Box>

            <Divider sx={{ my: 2, borderColor: 'divider' }} />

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
            </Box>
          </Card>
        </Box>

        {/* Forms */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Profile Form */}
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
                    required
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Email Address
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={currentEmail}
                    disabled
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
                  />
                </Box>

                <Box sx={{ gridColumn: { xs: '1', sm: '1 / span 2' } }}>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                    Bio
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                  />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={updateProfileMutation.isPending}
                  sx={{ fontWeight: 750, borderRadius: '10px', px: 3.5 }}
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
                </Button>
              </Box>
            </Box>
          </Card>

          {/* Password Form */}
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
                  }}
                >
                  {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                </Button>
              </Box>
            </Box>
          </Card>
        </Box>
      </Box>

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

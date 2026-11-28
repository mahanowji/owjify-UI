import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import { useChangePassword } from '../hooks/authHooks'

interface ChangePasswordModalProps {
  open: boolean
  onClose: () => void
}

export function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [success, setSuccess] = useState(false)

  const changeMutation = useChangePassword()

  const handleReset = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmNewPassword('')
    setErrorMsg('')
    setSuccess(false)
    onClose()
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.')
      return
    }

    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      return
    }

    changeMutation.mutate(
      { currentPassword, newPassword, confirmNewPassword },
      {
        onSuccess: () => {
          setSuccess(true)
          setTimeout(handleReset, 2000)
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : 'Failed to change password.'
          setErrorMsg(message)
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onClose={handleReset}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px',
          color: 'text.primary',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography variant="h6" fontWeight={700}>
          Change Password
        </Typography>
        <IconButton onClick={handleReset} size="small" sx={{ color: 'var(--text-secondary)' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {success ? (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <CheckCircleOutlineIcon sx={{ fontSize: 48, color: 'var(--accent-brand)', mb: 1 }} />
            <Typography variant="h6" sx={{ color: 'var(--accent-brand)', fontWeight: 600 }}>
              Password Changed
            </Typography>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.88rem', mt: 1 }}>
              Your password has been updated securely.
            </Typography>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {errorMsg && (
              <Box sx={{ p: 1.5, borderRadius: '8px', bgcolor: 'rgba(251, 113, 133, 0.1)', color: '#F27F9A', fontSize: '0.85rem' }}>
                {errorMsg}
              </Box>
            )}

            <TextField
              label="Current Password"
              type={showCurrent ? 'text' : 'password'}
              fullWidth
              required
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowCurrent(v => !v)} edge="end" size="small">
                      {showCurrent ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="New Password"
              type={showNew ? 'text' : 'password'}
              fullWidth
              required
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowNew(v => !v)} edge="end" size="small">
                      {showNew ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm New Password"
              type={showConfirm ? 'text' : 'password'}
              fullWidth
              required
              value={confirmNewPassword}
              onChange={e => setConfirmNewPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirm(v => !v)} edge="end" size="small">
                      {showConfirm ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={changeMutation.isPending || !currentPassword || !newPassword}
              sx={{
                mt: 1,
                bgcolor: 'var(--accent-brand)',
                color: 'var(--accent-brand-contrast)',
                fontWeight: 700,
                '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
              }}
            >
              {changeMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Save Password'}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
}

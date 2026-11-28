import { useState, type FormEvent } from 'react'
import {
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material'

import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link, useSearchParams } from 'react-router-dom'
import { useResetPassword } from '../hooks/authHooks'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'

function OwjifyLogo() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OWJIFY logo"
      role="img"
      style={{
        filter: 'drop-shadow(0px 4px 16px rgba(155, 140, 255, 0.3))',
        marginTop: '-6px',
      }}
    >
      <g transform="translate(0, 6)">
        <path d="M24 4L44 20L24 44L4 20L24 4Z" fill="url(#owjify-gradient)" />
        <path d="M24 10L36 20L24 36L12 20L24 10Z" fill="var(--bg-app)" />
        <path d="M24 16L29 20L24 28L19 20L24 16Z" fill="var(--accent-brand)" />
      </g>
      <defs>
        <linearGradient id="owjify-gradient" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent-brand)" />
          <stop offset="1" stopColor="var(--accent-brand-hover)" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const initialEmail = searchParams.get('email') || ''
  const initialToken = searchParams.get('token') || ''

  const [email, setEmail] = useState(initialEmail)
  const [token, setToken] = useState(initialToken)
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [errorMsg, setErrorMsg] = useState('')
  const [openErrorModal, setOpenErrorModal] = useState(false)
  const [success, setSuccess] = useState(false)

  const resetMutation = useResetPassword()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Passwords do not match.')
      setOpenErrorModal(true)
      return
    }

    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      setOpenErrorModal(true)
      return
    }

    resetMutation.mutate(
      {
        email: email.trim(),
        token: token.trim(),
        newPassword,
        confirmNewPassword,
      },
      {
        onSuccess: () => {
          setSuccess(true)
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : 'Failed to reset password.'
          setErrorMsg(message)
          setOpenErrorModal(true)
        },
      }
    )
  }

  return (
    <main className="verify-shell">
      <div className="verify-topbar">
        <Link to="/login" className="brand-mark">
          <OwjifyLogo />
          <span>OWJIFY</span>
        </Link>
        <ThemeToggleButton size="small" />
      </div>

      <section className="verify-card">
        <div className="verify-icon">
          <KeyOutlinedIcon sx={{ fontSize: 34 }} />
        </div>

        {success ? (
          <>
            <Typography component="h1">Password Reset Complete</Typography>
            <Typography className="verify-description">
              Your password has been changed successfully. You can now sign in with your new password.
            </Typography>

            <div className="success-state">
              <CheckCircleOutlineIcon sx={{ fontSize: 21 }} /> Password updated securely
            </div>

            <Link to="/login">
              <Button variant="contained" fullWidth className="submit-button" sx={{ mt: 2 }}>
                Go to Login
              </Button>
            </Link>
          </>
        ) : (
          <>
            <span className="step-label centered">
              SECURITY <span /> NEW CREDENTIALS
            </span>

            <Typography component="h1">Reset your password</Typography>
            <Typography className="verify-description">
              Enter the reset token received in your email along with your new password.
            </Typography>

            <form onSubmit={handleSubmit} className="verify-form">
              <TextField
                label="Email address"
                type="email"
                required
                fullWidth
                value={email}
                onChange={e => setEmail(e.target.value)}
              />

              <TextField
                label="Reset Token"
                placeholder="Paste the reset code/token from your email"
                required
                fullWidth
                value={token}
                onChange={e => setToken(e.target.value)}
              />

              <TextField
                label="New password"
                type={showPassword ? 'text' : 'password'}
                required
                fullWidth
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(v => !v)} edge="end">
                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Confirm new password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                fullWidth
                value={confirmNewPassword}
                onChange={e => setConfirmNewPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(v => !v)} edge="end">
                        {showConfirmPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={resetMutation.isPending || !email || !token || !newPassword}
                className="submit-button"
              >
                {resetMutation.isPending ? (
                  <>
                    <CircularProgress size={19} color="inherit" />
                    Resetting...
                  </>
                ) : (
                  'Update Password'
                )}
              </Button>
            </form>

            <Link to="/login" className="back-link">
              <ArrowBackIcon sx={{ fontSize: 17 }} /> Back to login
            </Link>
          </>
        )}
      </section>

      <div className="verify-footer">
        SECURITY GATEWAY. <span>© OWJIFY 2026</span>
      </div>

      <Dialog
        open={openErrorModal}
        onClose={() => setOpenErrorModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'var(--bg-surface)',
            backgroundImage: 'none',
            border: '1px solid rgba(155, 140, 255, 0.2)',
            borderRadius: '16px',
            color: '#fff',
            padding: '8px',
          },
        }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', pt: 4, pb: 4 }}>
          <IconButton
            aria-label="close"
            onClick={() => setOpenErrorModal(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'rgba(255, 255, 255, 0.5)', '&:hover': { color: '#fff' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <ErrorOutlineIcon sx={{ fontSize: 44, color: '#ef4444', mb: 2 }} />

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Reset Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            {errorMsg || 'Could not reset password. Please check your token and try again.'}
          </Typography>

          <Button
            onClick={() => setOpenErrorModal(false)}
            variant="contained"
            fullWidth
            sx={{ backgroundColor: 'var(--accent-brand)', color: 'var(--accent-brand-contrast)', fontWeight: 600, borderRadius: '8px' }}
          >
            Try Again
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}

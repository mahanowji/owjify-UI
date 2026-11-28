import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'

import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import MailOutlineIcon from '@mui/icons-material/MailOutline'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link } from 'react-router-dom'
import { useForgotPassword } from '../hooks/authHooks'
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

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [openErrorModal, setOpenErrorModal] = useState(false)
  const forgotMutation = useForgotPassword()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    forgotMutation.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          setSubmitted(true)
        },
        onError: () => {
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
          <MailOutlineIcon sx={{ fontSize: 34 }} />
        </div>

        {submitted ? (
          <>
            <Typography component="h1">Check your email</Typography>
            <Typography className="verify-description">
              If an account with <strong style={{ color: 'var(--accent-brand)' }}>{email}</strong> exists, we have sent instructions to reset your password.
            </Typography>

            <div className="success-state">
              <CheckCircleOutlineIcon sx={{ fontSize: 21 }} /> Instructions dispatched
            </div>

            <Link to="/login">
              <Button variant="contained" fullWidth className="submit-button" sx={{ mt: 2 }}>
                Return to Login
              </Button>
            </Link>
          </>
        ) : (
          <>
            <span className="step-label centered">
              SECURITY <span /> PASSWORD RECOVERY
            </span>

            <Typography component="h1">Forgot your password?</Typography>
            <Typography className="verify-description">
              Enter your account's email address and we'll send you a secure link to reset it.
            </Typography>

            <form onSubmit={handleSubmit} className="verify-form">
              <TextField
                label="Email address"
                placeholder="you@example.com"
                type="email"
                required
                fullWidth
                value={email}
                onChange={e => setEmail(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={forgotMutation.isPending || !email.trim()}
                className="submit-button"
              >
                {forgotMutation.isPending ? (
                  <>
                    <CircularProgress size={19} color="inherit" />
                    Sending link...
                  </>
                ) : (
                  'Send Reset Instructions'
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

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', mb: 2 }}>
            <ErrorOutlineIcon sx={{ fontSize: 32, color: '#ef4444' }} />
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1.2rem' }}>
            Request Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            Could not dispatch password reset instructions. Please check the email and try again.
          </Typography>

          <Button
            onClick={() => setOpenErrorModal(false)}
            variant="contained"
            fullWidth
            sx={{ backgroundColor: 'var(--accent-brand)', color: 'var(--accent-brand-contrast)', fontWeight: 600, textTransform: 'none', borderRadius: '8px', '&:hover': { backgroundColor: 'var(--accent-brand)' } }}
          >
            OK
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}

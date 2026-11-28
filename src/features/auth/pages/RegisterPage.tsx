import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material'

import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useRegister } from '../hooks/useRegister'
import type { AccountType, RegisterRequest } from '../types/auth.types'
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
        <path
          d="M24 4L44 20L24 44L4 20L24 4Z"
          fill="url(#owjify-gradient)"
        />
        <path
          d="M24 10L36 20L24 36L12 20L24 10Z"
          fill="var(--bg-app)"
        />
        <path
          d="M24 16L29 20L24 28L19 20L24 16Z"
          fill="var(--accent-brand)"
        />
      </g>

      <defs>
        <linearGradient
          id="owjify-gradient"
          x1="4"
          y1="4"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--accent-brand)" />
          <stop offset="1" stopColor="var(--accent-brand-hover)" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status && error.response.status >= 500) {
      return 'Our servers are having a moment. Please try again later.'
    }

    const data = error.response?.data as {
      message?: string
      title?: string
      errors?: Record<string, string[]>
    } | undefined

    const validationMessage = data?.errors
      ? Object.values(data.errors).flat()[0]
      : undefined

    return (
      validationMessage ||
      data?.message ||
      data?.title ||
      'Something went wrong. Please check your details and try again.'
    )
  }

  return error instanceof Error
    ? error.message
    : 'Registration failed. Please try again.'
}

export function RegisterPage() {
  const navigate = useNavigate()
  const registerMutation = useRegister()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [form, setForm] = useState<RegisterRequest>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: 'Customer',
  })

  const [formError, setFormError] = useState('')
  const [openErrorModal, setOpenErrorModal] = useState(false)

  const update = <K extends keyof RegisterRequest>(
    field: K,
    value: RegisterRequest[K],
  ) => {
    setForm(current => ({
      ...current,
      [field]: value,
    }))

    setFormError('')
    registerMutation.reset()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.')
      setOpenErrorModal(true)
      return
    }

    if (form.password.length < 8) {
      setFormError('Password must contain at least 8 characters.')
      setOpenErrorModal(true)
      return
    }

    registerMutation.mutate(form, {
      onSuccess: () => {
    
        localStorage.setItem('pendingVerificationEmail', form.email)

        navigate('/verify-email', {
          state: { email: form.email },
        })
      },
      onError: () => {
        setOpenErrorModal(true)
      }
    })
  }

  const handleCloseModal = () => {
    setOpenErrorModal(false)
  }

  const currentErrorMessage = formError || (registerMutation.isError ? getErrorMessage(registerMutation.error) : '')

  return (
    <main className="auth-shell">

      {/* Left Brand Panel */}
      <section className="brand-panel">

        <Link
          to="/register"
          className="brand-mark"
          aria-label="OWJIFY home"
        >
          <OwjifyLogo />

          <span>
            OWJIFY
          </span>
        </Link>

        <div className="brand-copy">

          <span className="eyebrow">
            <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <Typography component="h1" className="brand-title">
            Good work begins
            <br />
            with the <em>right people.</em>
          </Typography>

          <Typography className="brand-description">
            A place where trusted professionals and people with real needs
            find each other.
          </Typography>

          <div className="brand-feature">

            <span className="feature-icon">
              <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} />
            </span>

            <div>
              <strong>Built around trust</strong>

              <small>
                Start with a verified email and a real account.
              </small>
            </div>

          </div>

        </div>

        <div className="brand-footer">
          <span>© OWJIFY 2026</span>
        </div>

        {/* فقط دایره پایینی (brand-orb-one) رو نگه داشتیم. دایره بالایی (two) حذف شد */}
        <div className="brand-orb brand-orb-one" />

      </section>

      {/* Right Form Panel */}
      <section className="form-panel">
        <Box sx={{ position: 'absolute', top: 24, right: 28, zIndex: 10 }}>
          <ThemeToggleButton size="small" />
        </Box>

        <div className="mobile-brand">

          <OwjifyLogo />

          <strong>
            OWJIFY
          </strong>

        </div>

        <div className="form-wrap">

          <div className="form-heading">

            <span className="step-label">
              01 <span /> CREATE YOUR ACCOUNT
            </span>

            <Typography component="h2">
              Create your account
            </Typography>

            <Typography component="p">
              Join OWJIFY and make your next connection count.
            </Typography>

          </div>

          <Box
            component="form"
            onSubmit={handleSubmit}
            className="auth-form"
          >

            <TextField
              label="Full name"
              placeholder="Enter your full name"
              autoComplete="name"
              fullWidth
              required
              inputProps={{ minLength: 2 }}
              value={form.fullName}
              onChange={e => update('fullName', e.target.value)}
            />

            <TextField
              label="Email address"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              fullWidth
              required
              value={form.email}
              onChange={e => update('email', e.target.value)}
            />

            <div className="field-grid">

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                fullWidth
                required
                value={form.password}
                onChange={e => update('password', e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="Toggle password visibility"
                        onClick={() => setShowPassword(v => !v)}
                        edge="end"
                      >
                        {showPassword
                          ? <VisibilityOffIcon fontSize="small" />
                          : <VisibilityIcon fontSize="small" />
                        }
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Confirm password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                fullWidth
                required
                value={form.confirmPassword}
                onChange={e => update('confirmPassword', e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="Toggle confirm password visibility"
                        onClick={() => setShowConfirmPassword(v => !v)}
                        edge="end"
                      >
                        {showConfirmPassword
                          ? <VisibilityOffIcon fontSize="small" />
                          : <VisibilityIcon fontSize="small" />
                        }
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

            </div>

            <FormControl className="account-type-control">

              <FormLabel>
                How will you use OWJIFY?
              </FormLabel>

              <RadioGroup
                row
                value={form.accountType}
                onChange={e =>
                  update('accountType', e.target.value as AccountType)
                }
              >

                <FormControlLabel
                  value="Customer"
                  control={<Radio />}
                  label={
                    <span className="role-option">
                      <strong>Customer</strong>
                      <small>I'm looking for a service</small>
                    </span>
                  }
                />

                <FormControlLabel
                  value="Professional"
                  control={<Radio />}
                  label={
                    <span className="role-option">
                      <strong>Professional</strong>
                      <small>I offer my expertise</small>
                    </span>
                  }
                />

              </RadioGroup>

            </FormControl>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={registerMutation.isPending}
              className="submit-button"
              endIcon={
                !registerMutation.isPending && (
                  <ArrowForwardIcon fontSize="small" />
                )
              }
            >

              {registerMutation.isPending ? (
                <>
                  <CircularProgress size={19} color="inherit" />
                  Creating account...
                </>
              ) : (
                'Create account'
              )}

            </Button>

            <Typography className="form-terms">
              By creating an account, you agree to use OWJIFY responsibly.
            </Typography>

          </Box>

          <div className="form-bottom">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>

        </div>

      </section>

      {/* 🌟 پاپ‌آپ نمایش خطا (Modal) */}
      <Dialog
        open={openErrorModal}
        onClose={handleCloseModal}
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
          }
        }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', pt: 4, pb: 4 }}>

          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: 'rgba(255, 255, 255, 0.5)',
              '&:hover': { color: '#fff' }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              mb: 2,
            }}
          >
            <ErrorOutlineIcon sx={{ fontSize: 32, color: '#ef4444' }} />
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1.2rem' }}>
            Registration Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            {currentErrorMessage}
          </Typography>

          <Button
            onClick={handleCloseModal}
            variant="contained"
            fullWidth
            sx={{
              backgroundColor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '8px',
              '&:hover': {
                backgroundColor: 'var(--accent-brand)',
              }
            }}
          >
            Try Again
          </Button>
        </DialogContent>
      </Dialog>

    </main>
  )
}
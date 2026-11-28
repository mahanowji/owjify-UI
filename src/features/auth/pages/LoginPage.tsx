import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material'

import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CloseIcon from '@mui/icons-material/Close'

import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useLogin } from '../hooks/authHooks'
import type { LoginRequest } from '../types/auth.types'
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

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    console.error('[OWJIFY Login Error Details]:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
    })

    // 1. Connection / Network Error (backend not reachable or proxy failed)
    if (!error.response) {
      if (error.code === 'ERR_NETWORK') {
        return 'Network Error (ERR_NETWORK): Request could not reach the backend. Please ensure your ASP.NET Core API is running at https://localhost:7121 (or check the Vite proxy settings).'
      }
      return `Connection failed: ${error.message || 'Cannot reach server'}. Please verify backend is running.`
    }

    // 2. 404 Route Not Found
    if (error.response.status === 404) {
      return `Endpoint not found (404) at ${error.config?.baseURL || ''}${error.config?.url || ''}. Please verify backend route.`
    }

    // 3. 500+ Internal Server Error
    if (error.response.status >= 500) {
      const data = error.response.data as { message?: string; detail?: string } | undefined
      return data?.message || data?.detail || 'Server error (500). Please check backend terminal logs for exception details.'
    }

    // 4. Validation / Business Errors
    const data = error.response.data as {
      message?: string
      title?: string
      errors?: string[] | Record<string, string[]>
    } | undefined

    if (data?.errors) {
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        return data.errors[0]
      }
      if (typeof data.errors === 'object') {
        const first = Object.values(data.errors).flat()[0]
        if (first) return first
      }
    }

    if (data?.message) return data.message
    if (data?.title) return data.title

    // 5. 401 Unauthorized
    if (error.response.status === 401) {
      return 'Invalid credentials. Please verify your email and password.'
    }

    return `Request failed with status ${error.response.status}.`
  }

  return error instanceof Error ? error.message : 'Login failed. Please try again.'
}

export function LoginPage() {
  const navigate = useNavigate()
  const loginMutation = useLogin()

  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState<LoginRequest>({
    email: '',
    password: '',
    rememberMe: false,
  })

  const [formError, setFormError] = useState('')
  const [openErrorModal, setOpenErrorModal] = useState(false)

  const update = <K extends keyof LoginRequest>(field: K, value: LoginRequest[K]) => {
    setForm(current => ({
      ...current,
      [field]: value,
    }))
    setFormError('')
    loginMutation.reset()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.email || !form.password) {
      setFormError('Please enter both email and password.')
      setOpenErrorModal(true)
      return
    }

    loginMutation.mutate(form, {
      onSuccess: (authData) => {
        // If user is Admin, direct to the Admin Panel immediately!
        if (authData.role === 'Admin') {
          navigate('/admin')
        } else {
          navigate('/')
        }
      },
      onError: () => {
        setOpenErrorModal(true)
      },
    })
  }

  const handleCloseModal = () => {
    setOpenErrorModal(false)
  }

  const currentErrorMessage = formError || (loginMutation.isError ? getErrorMessage(loginMutation.error) : '')

  return (
    <main className="auth-shell">
      {/* Left Brand Panel */}
      <section className="brand-panel">
        <Link to="/" className="brand-mark" aria-label="OWJIFY home">
          <OwjifyLogo />
          <span>OWJIFY</span>
        </Link>

        <div className="brand-copy">
          <span className="eyebrow">
            ACCOUNT ACCESS
          </span>

          <Typography component="h1" className="brand-title">
            Unlock your work,
            <br />
            power your <em>next move.</em>
          </Typography>

          <Typography className="brand-description">
            Sign in to manage your marketplace activity, connect with verified professionals, and explore new opportunities.
          </Typography>

          <div className="brand-feature">
            <span className="feature-icon">
              <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} />
            </span>
            <div>
              <strong>Secure & Verified Access</strong>
              <small>Protected with industry-grade authentication & token encryption.</small>
            </div>
          </div>
        </div>

        <div className="brand-footer">
          <span>© OWJIFY 2026</span>
        </div>

        <div className="brand-orb brand-orb-one" />
      </section>

      {/* Right Form Panel */}
      <section className="form-panel">
        <Box sx={{ position: 'absolute', top: 24, right: 28, zIndex: 10 }}>
          <ThemeToggleButton size="small" />
        </Box>

        <div className="mobile-brand">
          <OwjifyLogo />
          <strong>OWJIFY</strong>
        </div>

        <div className="form-wrap">
          <div className="form-heading">
            <span className="step-label">
              01 <span /> ACCOUNT LOGIN
            </span>

            <Typography component="h2">Sign in to your account</Typography>
            <Typography component="p">
              Enter your credentials below to access your OWJIFY workspace.
            </Typography>
          </div>

          <Box component="form" onSubmit={handleSubmit} className="auth-form">
            <TextField
              label="Email address"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              fullWidth
              required
              autoFocus
              value={form.email}
              onChange={e => update('email', e.target.value)}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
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
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: -1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.rememberMe}
                    onChange={e => update('rememberMe', e.target.checked)}
                    sx={{ color: '#64705e', '&.Mui-checked': { color: 'var(--accent-brand)' } }}
                  />
                }
                label={<Typography sx={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Remember me</Typography>}
              />

              <Link
                to="/forgot-password"
                style={{ color: 'var(--accent-brand)', fontSize: '0.84rem', fontWeight: 600 }}
              >
                Forgot password?
              </Link>
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loginMutation.isPending}
              className="submit-button"
              endIcon={!loginMutation.isPending && <ArrowForwardIcon sx={{ fontSize: 18 }} />}
            >
              {loginMutation.isPending ? (
                <>
                  <CircularProgress size={19} color="inherit" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>

            <div className="form-bottom">
              Don't have an account yet?
              <Link to="/register">Create an account</Link>
            </div>
          </Box>
        </div>

        <span className="form-corner-note">OWJIFY IDENTITY GATEWAY</span>
      </section>

      {/* Error Feedback Modal */}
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
          },
        }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', pt: 4, pb: 4 }}>
          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'rgba(255, 255, 255, 0.5)', '&:hover': { color: '#fff' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', mb: 2 }}>
            <ErrorOutlineIcon sx={{ fontSize: 32, color: '#ef4444' }} />
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1.2rem' }}>
            Login Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            {currentErrorMessage}
          </Typography>

          <Button
            onClick={handleCloseModal}
            variant="contained"
            fullWidth
            sx={{ backgroundColor: 'var(--accent-brand)', color: 'var(--accent-brand-contrast)', fontWeight: 600, textTransform: 'none', borderRadius: '8px', '&:hover': { backgroundColor: 'var(--accent-brand)' } }}
          >
            Try Again
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}

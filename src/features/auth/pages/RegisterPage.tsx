
import { useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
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

import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useRegister } from '../hooks/useRegister'
import type { AccountType, RegisterRequest } from '../types/auth.types'

// OWJIFY Custom Logo
// OWJIFY Custom Logo - Professional & Minimal
// OWJIFY Custom Logo - Abstract & Premium
function OwjifyLogo() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OWJIFY logo"
      role="img"
      style={{
        filter: 'drop-shadow(0px 4px 16px rgba(163, 230, 53, 0.3))',
      }}
    >
      {/* 
        کانسپت: یک الماس انتزاعی (Abstract Diamond) 
        که نشان‌دهنده ارزش، برش دقیق و اتصال است.
      */}
      
      {/* بدنه اصلی الماس با گرادیانت */}
      <path
        d="M24 4L44 20L24 44L4 20L24 4Z"
        fill="url(#owjify-gradient)"
      />
      
      {/* برش داخلی (Negative Space) برای ایجاد عمق */}
      <path
        d="M24 10L36 20L24 36L12 20L24 10Z"
        fill="#10140E"
      />
      
      {/* هسته مرکزی درخشان */}
      <path
        d="M24 16L29 20L24 28L19 20L24 16Z"
        fill="#A3E635"
      />

      {/* تعریف گرادیانت سبز */}
      <defs>
        <linearGradient
          id="owjify-gradient"
          x1="4"
          y1="4"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#A3E635" />
          <stop offset="1" stopColor="#4D7C0F" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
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
      error.message ||
      'Registration failed. Please try again.'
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
      return
    }

    if (form.password.length < 8) {
      setFormError('Password must contain at least 8 characters.')
      return
    }

    registerMutation.mutate(form, {
      onSuccess: () => {
        navigate('/verify-email', {
          state: { email: form.email },
        })
      },
    })
  }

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
            OWJIFY<span className="brand-dot">.</span>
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
          <span>CONNECT. COLLABORATE. GROW.</span>
          <span>© OWJIFY 2026</span>
        </div>

        <div className="brand-orb brand-orb-one" />
        <div className="brand-orb brand-orb-two" />

      </section>

      {/* Right Form Panel */}
      <section className="form-panel">

        <div className="mobile-brand">

          <OwjifyLogo />

          <strong>
            OWJIFY<span className="brand-dot">.</span>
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

          {(formError || registerMutation.isError) && (
            <Alert severity="error" className="form-alert">
              {formError || getErrorMessage(registerMutation.error)}
            </Alert>
          )}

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

        <div className="form-corner-note">
          A BETTER WAY TO FIND YOUR PEOPLE.
        </div>

      </section>

    </main>
  )
}

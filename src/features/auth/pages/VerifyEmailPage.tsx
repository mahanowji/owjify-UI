import { useState, useEffect, type FormEvent } from 'react'
import { 
  Box,
  Button, 
  CircularProgress, 
  Dialog,
  DialogContent,
  IconButton,
  TextField, 
  Typography 
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CloseIcon from '@mui/icons-material/Close'
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useConfirmEmail } from '../hooks/useConfirmEmail'
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton'

// 🌟 کد لوگوی OWJIFY
function OwjifyLogo() {
  return (
    <svg
      width="36"
      height="36"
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
        <path d="M24 4L44 20L24 44L4 20L24 4Z" fill="url(#owjify-gradient-verify)" />
        <path d="M24 10L36 20L24 36L12 20L24 10Z" fill="var(--bg-app)" />
        <path d="M24 16L29 20L24 28L19 20L24 16Z" fill="var(--accent-brand)" />
      </g>
      <defs>
        <linearGradient id="owjify-gradient-verify" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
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
    const data = error.response?.data as { message?: string; title?: string } | undefined
    return data?.message || data?.title || error.message || 'Verification failed. Please try again.'
  }
  return error instanceof Error ? error.message : 'Verification failed. Please try again.'
}

export function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  
  const emailFromState = (location.state as { email?: string } | null)?.email
  
  const [email, setEmail] = useState(() => {
    return emailFromState || localStorage.getItem('pendingVerificationEmail') || ''
  })
  
  const [code, setCode] = useState('')
  const [success, setSuccess] = useState(false)
  const [openErrorModal, setOpenErrorModal] = useState(false)
  const [openTimeoutModal, setOpenTimeoutModal] = useState(false) 
  
  // 🌟 استیت جدید برای زمان باقی‌مانده
  const [timeLeft, setTimeLeft] = useState(300)
  
  const confirmMutation = useConfirmEmail()

  // 🌟 افکت اول: تنظیم زمان انقضا در localStorage (فقط یک بار در ابتدا)
  useEffect(() => {
    if (emailFromState) {
      localStorage.setItem('pendingVerificationEmail', emailFromState)
      setEmail(emailFromState)
    }

    // بررسی اینکه آیا زمان انقضا قبلاً ذخیره شده یا نه
    const storedExpiry = localStorage.getItem('verificationExpiryTime')
    
    if (!storedExpiry) {
      // اگر نبود، یک زمان انقضای جدید (الان + 5 دقیقه) بساز و ذخیره کن
      const expiryTime = Date.now() + 5 * 60 * 1000 // 5 دقیقه به میلی‌ثانیه
      localStorage.setItem('verificationExpiryTime', expiryTime.toString())
    } else {
      // اگر از قبل بود (کاربر برگشته)، زمان باقی‌مانده واقعی را محاسبه کن
      const remaining = Math.max(0, Math.floor((parseInt(storedExpiry) - Date.now()) / 1000))
      setTimeLeft(remaining)
      
      if (remaining === 0) {
        setOpenTimeoutModal(true)
      }
    }
  }, []) // آرایه خالی یعنی فقط یک بار موقع لود شدن کامپوننت اجرا شود

  // 🌟 افکت دوم: شمارش معکوس
  useEffect(() => {
    if (timeLeft <= 0 || success || openTimeoutModal) return

    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timerId)
  }, [timeLeft, success, openTimeoutModal])

  // 🌟 افکت سوم: وقتی زمان به صفر رسید
  useEffect(() => {
    if (timeLeft === 0 && !success) {
      setOpenTimeoutModal(true)
      localStorage.removeItem('pendingVerificationEmail')
      localStorage.removeItem('verificationExpiryTime') // پاک کردن زمان انقضا
    }
  }, [timeLeft, success])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    
    if (!email.trim()) {
      setOpenErrorModal(true)
      return
    }

    confirmMutation.mutate({ 
      email: email.trim(), 
      VerificationCode: code 
    }, {
      onSuccess: () => {
        setSuccess(true)
        localStorage.removeItem('pendingVerificationEmail')
        localStorage.removeItem('verificationExpiryTime') // پاک کردن زمان انقضا
      },
      onError: () => setOpenErrorModal(true),
    })
  }

  const handleCloseModal = () => setOpenErrorModal(false)

  const handleTimeoutClose = () => {
    setOpenTimeoutModal(false)
    navigate('/register')
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <main className="verify-shell">
      <div className="verify-topbar">
        <Link to="/register" className="brand-mark">
          <OwjifyLogo />
          <span>OWJIFY</span>
        </Link>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <span className="secure-label">
            <VerifiedUserOutlinedIcon sx={{ fontSize: 17 }} /> SECURE EMAIL VERIFICATION
          </span>
          <ThemeToggleButton size="small" />
        </Box>
      </div>

      <section className="verify-card">
        <div className="verify-icon">
          <MarkEmailReadOutlinedIcon sx={{ fontSize: 34 }} />
        </div>
        
        {success ? (
          <>
            <span className="step-label centered">02 <span /> EMAIL VERIFIED</span>
            <Typography component="h1">You're all set.</Typography>
            <Typography className="verify-description">Your email address has been verified successfully.</Typography>
            <div className="success-state">
              <CheckCircleOutlineIcon sx={{ fontSize: 21 }} /> Email verification complete
            </div>
            <Button variant="contained" fullWidth className="submit-button" onClick={() => navigate('/login')}>
              Go to Login
            </Button>
          </>
        ) : (
          <>
            <span className="step-label centered">02 <span /> VERIFY YOUR EMAIL</span>
            <Typography component="h1">Check your inbox.</Typography>
            
            <Typography className="verify-description" sx={{ mb: 1 }}>
              We sent a 6-digit code to <strong style={{ color: 'var(--accent-brand)' }}>{email || 'your email'}</strong>
            </Typography>

            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: 1,
              mb: 3,
              color: timeLeft < 60 ? '#ef4444' : 'rgba(255, 255, 255, 0.7)',
              fontWeight: 600,
              fontSize: '0.95rem'
            }}>
              <TimerOutlinedIcon fontSize="small" />
              {timeLeft > 0 ? (
                <span>Code expires in: {formatTime(timeLeft)}</span>
              ) : (
                <span>Code expired</span>
              )}
            </Box>
            
            <form onSubmit={handleSubmit} className="verify-form">
              <TextField 
                label="6-digit verification code" 
                placeholder="000000" 
                fullWidth 
                required 
                autoFocus
                value={code} 
                onChange={e => { 
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); 
                  confirmMutation.reset() 
                }} 
                disabled={timeLeft === 0}
                inputProps={{ 
                  inputMode: 'numeric', 
                  maxLength: 6, 
                  dir: 'ltr', 
                  style: { letterSpacing: '0.45em', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 } 
                }} 
              />
              <Button 
                type="submit" 
                variant="contained" 
                fullWidth 
                disabled={confirmMutation.isPending || code.length !== 6 || !email.trim() || timeLeft === 0} 
                className="submit-button"
              >
                {confirmMutation.isPending ? <><CircularProgress size={19} color="inherit" /> Verifying...</> : 'Verify email'}
              </Button>
            </form>
            <Link to="/register" className="back-link">
              <ArrowBackIcon sx={{ fontSize: 17 }} /> Back to registration
            </Link>
          </>
        )}
      </section>

      <div className="verify-footer">
        YOUR ACCOUNT. YOUR NEXT CHAPTER. <span>© OWJIFY 2026</span>
      </div>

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
            sx={{ position: 'absolute', right: 8, top: 8, color: 'rgba(255, 255, 255, 0.5)', '&:hover': { color: '#fff' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', mb: 2 }}>
            <ErrorOutlineIcon sx={{ fontSize: 32, color: '#ef4444' }} />
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1.2rem' }}>
            Verification Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            {!email.trim() ? 'Email address is missing. Please go back and register.' : getErrorMessage(confirmMutation.error)}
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

      <Dialog
        open={openTimeoutModal}
        onClose={handleTimeoutClose}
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
          
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', mb: 2 }}>
            <TimerOutlinedIcon sx={{ fontSize: 32, color: '#ef4444' }} />
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1.2rem' }}>
            Time Expired
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            The verification code has expired. Please register again to receive a new code.
          </Typography>

          <Button
            onClick={handleTimeoutClose}
            variant="contained"
            fullWidth
            sx={{ backgroundColor: 'var(--accent-brand)', color: 'var(--accent-brand-contrast)', fontWeight: 600, textTransform: 'none', borderRadius: '8px', '&:hover': { backgroundColor: 'var(--accent-brand)' } }}
          >
            OK, Go to Register
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}
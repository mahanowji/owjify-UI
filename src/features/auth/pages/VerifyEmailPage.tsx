import { useState, type FormEvent } from 'react'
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
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useConfirmEmail } from '../hooks/useConfirmEmail'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    // مدیریت خطای 500 برای نمایش پیام زیباتر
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
  const emailFromRegister = (location.state as { email?: string } | null)?.email || ''
  const [email, setEmail] = useState(emailFromRegister)
  const [code, setCode] = useState('')
  const [success, setSuccess] = useState(false)
  
  // استیت برای کنترل پاپ‌آپ خطا
  const [openErrorModal, setOpenErrorModal] = useState(false)
  
  const confirmMutation = useConfirmEmail()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    confirmMutation.mutate({ email: email.trim(), code }, {
      onSuccess: () => setSuccess(true),
      onError: () => setOpenErrorModal(true), // باز کردن پاپ‌آپ در صورت خطا
    })
  }

  const handleCloseModal = () => {
    setOpenErrorModal(false)
  }

  return (
    <main className="verify-shell">
      <div className="verify-topbar">
        <Link to="/register" className="brand-mark">
          <span className="brand-symbol">O</span>
          <span>OWJIFY<span className="brand-dot">.</span></span>
        </Link>
        <span className="secure-label">
          <VerifiedUserOutlinedIcon sx={{ fontSize: 17 }} /> SECURE EMAIL VERIFICATION
        </span>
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
            <Button variant="contained" fullWidth className="submit-button" onClick={() => navigate('/register')}>
              Back to registration
            </Button>
          </>
        ) : (
          <>
            <span className="step-label centered">02 <span /> VERIFY YOUR EMAIL</span>
            <Typography component="h1">Check your inbox.</Typography>
            <Typography className="verify-description">Enter the 6-digit verification code sent to your email address.</Typography>
            
            {/* Alert قبلی حذف شد */}
            
            <form onSubmit={handleSubmit} className="verify-form">
              <TextField 
                label="Email address" 
                type="email" 
                fullWidth 
                required 
                value={email} 
                onChange={e => { setEmail(e.target.value); confirmMutation.reset() }} 
              />
              <TextField 
                label="6-digit verification code" 
                placeholder="000000" 
                fullWidth 
                required 
                value={code} 
                onChange={e => { 
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); 
                  confirmMutation.reset() 
                }} 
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
                disabled={confirmMutation.isPending || code.length !== 6 || !email.trim()} 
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

      {/* 🌟 پاپ‌آپ نمایش خطا (Modal) - دقیقاً هماهنگ با تم سایت */}
      <Dialog
        open={openErrorModal}
        onClose={handleCloseModal}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#131612',
            backgroundImage: 'none',
            border: '1px solid rgba(163, 230, 53, 0.2)',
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
            Verification Failed
          </Typography>

          <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', mb: 3 }}>
            {getErrorMessage(confirmMutation.error)}
          </Typography>

          <Button
            onClick={handleCloseModal}
            variant="contained"
            fullWidth
            sx={{
              backgroundColor: '#A3E635',
              color: '#10140E',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '8px',
              '&:hover': {
                backgroundColor: '#8bcc2b',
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
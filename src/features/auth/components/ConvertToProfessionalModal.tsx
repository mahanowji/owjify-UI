import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import { useConvertToProfessional } from '../hooks/authHooks'

interface ConvertToProfessionalModalProps {
  open: boolean
  onClose: () => void
}

export function ConvertToProfessionalModal({ open, onClose }: ConvertToProfessionalModalProps) {
  const [headline, setHeadline] = useState('')
  const [experienceYears, setExperienceYears] = useState(1)
  const [biography, setBiography] = useState('')
  const [location, setLocation] = useState('')
  const [hourlyRate, setHourlyRate] = useState<number | ''>('')
  const [description, setDescription] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [success, setSuccess] = useState(false)

  const convertMutation = useConvertToProfessional()

  const handleReset = () => {
    setHeadline('')
    setExperienceYears(1)
    setBiography('')
    setLocation('')
    setHourlyRate('')
    setDescription('')
    setErrorMsg('')
    setSuccess(false)
    onClose()
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!headline.trim()) {
      setErrorMsg('Professional headline is required.')
      return
    }

    convertMutation.mutate(
      {
        professionalHeadline: headline.trim(),
        experienceYears: Number(experienceYears),
        biography: biography.trim() || undefined,
        location: location.trim() || undefined,
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
        professionalDescription: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSuccess(true)
          setTimeout(handleReset, 2500)
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : 'Conversion failed.'
          setErrorMsg(message)
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onClose={handleReset}
      maxWidth="sm"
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WorkspacePremiumOutlinedIcon sx={{ color: 'var(--accent-brand)' }} />
          <Typography variant="h6" fontWeight={750}>
            Become an OWJIFY Professional
          </Typography>
        </Box>
        <IconButton onClick={handleReset} size="small" sx={{ color: 'var(--text-secondary)' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {success ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <CheckCircleOutlineIcon sx={{ fontSize: 56, color: 'var(--accent-brand)', mb: 1.5 }} />
            <Typography variant="h5" sx={{ color: 'var(--accent-brand)', fontWeight: 700 }}>
              Welcome as a Professional!
            </Typography>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.95rem', mt: 1 }}>
              Your account has been converted to a Professional profile. You can now publish service advertisements and receive client inquiries.
            </Typography>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Transition your customer account to offer your expertise, publish service advertisements, and work with clients across the globe.
            </Typography>

            {errorMsg && (
              <Box sx={{ p: 1.5, borderRadius: '8px', bgcolor: 'rgba(251, 113, 133, 0.1)', color: '#F27F9A', fontSize: '0.85rem' }}>
                {errorMsg}
              </Box>
            )}

            <TextField
              label="Professional Headline"
              placeholder="e.g. Senior Full Stack Engineer | React & .NET Specialist"
              fullWidth
              required
              value={headline}
              onChange={e => setHeadline(e.target.value)}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label="Years of Experience"
                type="number"
                fullWidth
                required
                inputProps={{ min: 0, max: 60 }}
                value={experienceYears}
                onChange={e => setExperienceYears(Math.max(0, parseInt(e.target.value) || 0))}
              />

              <TextField
                label="Hourly Rate ($ USD)"
                type="number"
                placeholder="e.g. 50"
                fullWidth
                inputProps={{ min: 0 }}
                value={hourlyRate}
                onChange={e => setHourlyRate(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </Box>

            <TextField
              label="Location / Timezone"
              placeholder="e.g. San Francisco, CA or Remote"
              fullWidth
              value={location}
              onChange={e => setLocation(e.target.value)}
            />

            <TextField
              label="Short Biography"
              placeholder="A brief summary of your background..."
              multiline
              rows={2}
              fullWidth
              value={biography}
              onChange={e => setBiography(e.target.value)}
            />

            <TextField
              label="Detailed Professional Description"
              placeholder="Describe the services and solutions you deliver..."
              multiline
              rows={3}
              fullWidth
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={convertMutation.isPending || !headline.trim()}
              sx={{
                mt: 1,
                minHeight: 48,
                bgcolor: 'var(--accent-brand)',
                color: 'var(--accent-brand-contrast)',
                fontWeight: 750,
                '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
              }}
            >
              {convertMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Convert Account to Professional'}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
}

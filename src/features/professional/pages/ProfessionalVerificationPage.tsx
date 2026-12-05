import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  Snackbar,
  Typography,
} from '@mui/material'

import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined'
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'

import {
  useProfessionalDashboard,
  useSubmitVerification,
} from '../hooks/useProfessional'
import { professionalApi } from '../api/professionalApi'

export function ProfessionalVerificationPage() {
  const { data: stats, isLoading, refetch } = useProfessionalDashboard()
  const submitVerifMutation = useSubmitVerification()

  const [documentType, setDocumentType] = useState('National ID')
  const [documentUrl, setDocumentUrl] = useState('')
  const [documentFileName, setDocumentFileName] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const verifStatus = stats?.verificationStatus
  const isApproved = verifStatus === 'Approved' || verifStatus === 2
  const isPending = verifStatus === 'Pending' || verifStatus === 1
  const isRejected = verifStatus === 'Rejected' || verifStatus === 3

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const res = await professionalApi.uploadFile(file, 'verifications')
      const uploadedUrl = res.data?.data?.fileUrl || res.data?.data?.url || (res.data as any)?.url
      if (uploadedUrl) {
        setDocumentUrl(uploadedUrl)
        setDocumentFileName(file.name)
        setToastMessage('Document attached successfully.')
      }
    } catch {
      setToastMessage('Failed to upload document. Please try again.')
    } finally {
      setIsUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!documentUrl.trim()) {
      setToastMessage('Please select and upload a verification document.')
      return
    }

    try {
      await submitVerifMutation.mutateAsync({
        documentType,
        documentUrl: documentUrl.trim(),
      })

      setToastMessage('Verification documents submitted successfully for staff review!')
      setDocumentUrl('')
      setDocumentFileName('')
      refetch()
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to submit verification.')
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            Specialist Verification Hub
          </Typography>

          {isApproved && (
            <Chip
              icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important', color: '#34d399' }} />}
              label="Verified"
              size="small"
              sx={{ bgcolor: 'rgba(52, 211, 153, 0.12)', color: '#34d399', fontWeight: 750 }}
            />
          )}

          {isPending && (
            <Chip
              icon={<HourglassEmptyOutlinedIcon sx={{ fontSize: '14px !important', color: '#fb923c' }} />}
              label="Under Review"
              size="small"
              sx={{ bgcolor: 'rgba(251, 146, 60, 0.12)', color: '#fb923c', fontWeight: 750 }}
            />
          )}
        </Box>

        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem' }}>
          Verify your official identity and professional qualifications to build trust and rank higher on OWJIFY.
        </Typography>
      </Box>

      {/* Status Banner */}
      {isApproved ? (
        <Card
          sx={{
            mb: 4,
            p: 4,
            borderRadius: '20px',
            bgcolor: 'background.paper',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            boxShadow: '0 8px 30px rgba(52, 211, 153, 0.1)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                bgcolor: 'rgba(52, 211, 153, 0.15)',
                color: '#34d399',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <CheckCircleOutlineIcon sx={{ fontSize: 34 }} />
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
                You Are a Fully Verified Specialist
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Your identity and professional credentials have been vetted and validated by OWJIFY operations staff. All your marketplace advertisements feature the official Verified Specialist badge.
              </Typography>
            </Box>
          </Box>
        </Card>
      ) : isPending ? (
        <Card
          sx={{
            mb: 4,
            p: 4,
            borderRadius: '20px',
            bgcolor: 'background.paper',
            border: '1px solid rgba(251, 146, 60, 0.35)',
            boxShadow: '0 8px 30px rgba(251, 146, 60, 0.1)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                bgcolor: 'rgba(251, 146, 60, 0.15)',
                color: '#fb923c',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <HourglassEmptyOutlinedIcon sx={{ fontSize: 34 }} />
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
                Verification Documents Under Review
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Our operations team has received your submission and is actively reviewing your credentials. Reviews are typically completed within 24 business hours.
              </Typography>
            </Box>
          </Box>
        </Card>
      ) : isRejected ? (
        <Card
          sx={{
            mb: 4,
            p: 4,
            borderRadius: '20px',
            bgcolor: 'background.paper',
            border: '1px solid rgba(251, 113, 133, 0.35)',
            boxShadow: '0 8px 30px rgba(251, 113, 133, 0.1)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                bgcolor: 'rgba(251, 113, 133, 0.15)',
                color: '#fb7185',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <ErrorOutlineIcon sx={{ fontSize: 34 }} />
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={850} sx={{ color: 'text.primary', mb: 0.5 }}>
                Verification Was Not Approved
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Your previous verification documents could not be validated. Please ensure your documents are clear, valid, and show your legal full name matching your profile, then re-submit below.
              </Typography>
            </Box>
          </Box>
        </Card>
      ) : null}

      {/* Grid: Submission Form (if not approved) + Benefits Card */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: isApproved ? '1fr' : '1.1fr 0.9fr' }, gap: 3 }}>
        {/* Document Submission Card (visible when not approved) */}
        {!isApproved && (
          <Card
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              p: 3.5,
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <VerifiedUserOutlinedIcon sx={{ color: 'primary.main', fontSize: 26 }} />
              <Typography variant="h6" fontWeight={850} sx={{ color: 'text.primary' }}>
                {isRejected ? 'Re-Submit Verification Documents' : 'Submit Verification Documents'}
              </Typography>
            </Box>

            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 3 }}>
              Please provide an official identification card, business license, or academic credential.
            </Typography>

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 0.8 }}>
                  Document Type *
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={documentType}
                    onChange={e => setDocumentType(e.target.value)}
                  >
                    <MenuItem value="National ID">National Identity Card / Smart Card</MenuItem>
                    <MenuItem value="Passport">International Passport</MenuItem>
                    <MenuItem value="Professional License">Professional License / Bar Membership</MenuItem>
                    <MenuItem value="University Degree">University Degree / Technical Diploma</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.secondary', mb: 1 }}>
                  Upload Verification Document *
                </Typography>

                {!documentUrl ? (
                  <Box
                    component="label"
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3.5,
                      border: '2px dashed',
                      borderColor: isUploading ? 'primary.main' : 'divider',
                      borderRadius: '14px',
                      bgcolor: isUploading ? 'rgba(168, 85, 247, 0.05)' : 'action.hover',
                      cursor: isUploading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'rgba(168, 85, 247, 0.04)',
                      },
                    }}
                  >
                    <input
                      type="file"
                      hidden
                      accept="image/*,.pdf"
                      disabled={isUploading}
                      onChange={handleFileUpload}
                    />

                    {isUploading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                        <CircularProgress size={22} color="primary" />
                        <Typography sx={{ fontSize: '0.86rem', fontWeight: 750, color: 'primary.main' }}>
                          Encrypting & uploading document...
                        </Typography>
                      </Box>
                    ) : (
                      <>
                        <UploadFileOutlinedIcon sx={{ fontSize: 36, color: 'primary.main', mb: 1 }} />
                        <Typography sx={{ fontSize: '0.9rem', fontWeight: 750, color: 'text.primary', mb: 0.5 }}>
                          Click to select document file
                        </Typography>
                        <Typography sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
                          Supported file formats: PDF, PNG, JPG (Maximum size: 15MB)
                        </Typography>
                      </>
                    )}
                  </Box>
                ) : (
                  <Card
                    sx={{
                      p: 2.2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderRadius: '14px',
                      bgcolor: 'rgba(52, 211, 153, 0.08)',
                      border: '1px solid rgba(52, 211, 153, 0.35)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 28 }} />
                      <Box>
                        <Typography sx={{ fontSize: '0.88rem', fontWeight: 750, color: 'text.primary' }}>
                          {documentFileName || 'Document Selected & Ready'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                          Document securely prepared for operator verification.
                        </Typography>
                      </Box>
                    </Box>

                    <Button
                      size="small"
                      color="error"
                      onClick={() => {
                        setDocumentUrl('')
                        setDocumentFileName('')
                      }}
                      sx={{ fontSize: '0.78rem', fontWeight: 750 }}
                    >
                      Remove / Change
                    </Button>
                  </Card>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={submitVerifMutation.isPending || !documentUrl.trim()}
                sx={{
                  mt: 1,
                  fontWeight: 800,
                  borderRadius: '10px',
                  py: 1.2,
                }}
              >
                {submitVerifMutation.isPending ? 'Submitting Documents...' : 'Submit Verification Request'}
              </Button>
            </Box>
          </Card>
        )}

        {/* Benefits & Trust Guidelines */}
        <Card
          sx={{
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            p: 3.5,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <SecurityOutlinedIcon sx={{ color: '#38bdf8', fontSize: 26 }} />
            <Typography variant="h6" fontWeight={850} sx={{ color: 'text.primary' }}>
              Why Verification Matters
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TrendingUpOutlinedIcon sx={{ color: '#34d399', fontSize: 22, mt: 0.3 }} />
              <Box>
                <Typography sx={{ fontWeight: 750, fontSize: '0.9rem', color: 'text.primary' }}>
                  Higher Search Visibility
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.5 }}>
                  Verified specialists appear at the top of category searches and marketplace recommendations.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <CheckCircleOutlineIcon sx={{ color: '#38bdf8', fontSize: 22, mt: 0.3 }} />
              <Box>
                <Typography sx={{ fontWeight: 750, fontSize: '0.9rem', color: 'text.primary' }}>
                  Official Verified Badge
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.5 }}>
                  Gain customer trust instantly with the green Verified checkmark displayed on your profile and ads.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <SecurityOutlinedIcon sx={{ color: 'primary.main', fontSize: 22, mt: 0.3 }} />
              <Box>
                <Typography sx={{ fontWeight: 750, fontSize: '0.9rem', color: 'text.primary' }}>
                  Bank-Grade Privacy
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.5 }}>
                  Your documents are strictly encrypted and evaluated only by authorized internal administrators.
                </Typography>
              </Box>
            </Box>
          </Box>
        </Card>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={!!toastMessage}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity={toastMessage?.includes('Failed') ? 'error' : 'success'}
          sx={{ width: '100%', borderRadius: '10px' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

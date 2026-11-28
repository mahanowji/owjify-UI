import { useState } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CloseIcon from '@mui/icons-material/Close'

import { useAdminSettings, useUpdateSetting } from '../hooks/useAdmin'
import type { PlatformSettingDto } from '../types/admin.types'

export function AdminSettingsPage() {
  const { data: settings, isLoading, refetch } = useAdminSettings()
  const [selectedSetting, setSelectedSetting] = useState<PlatformSettingDto | null>(null)
  const [editValue, setEditValue] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [openModal, setOpenModal] = useState(false)

  const updateMutation = useUpdateSetting()

  const handleOpenEdit = (setting: PlatformSettingDto) => {
    setSelectedSetting(setting)
    setEditValue(setting.value)
    setEditDesc(setting.description || '')
    setOpenModal(true)
  }

  const handleSave = async () => {
    if (!selectedSetting) return

    await updateMutation.mutateAsync({
      key: selectedSetting.key,
      request: {
        value: editValue,
        description: editDesc || undefined,
      },
    })

    setOpenModal(false)
    refetch()
  }

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
          Platform Configuration & Settings
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Manage global application parameters, commission rates, and feature toggles.
        </Typography>
      </Box>

      <TableContainer
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px',
          boxShadow: 'var(--card-shadow)',
          overflow: 'hidden',
        }}
      >
        {isLoading ? (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress sx={{ color: 'var(--accent-brand)' }} />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: theme => ('var(--bg-panel)') }}>
              <TableRow>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>SETTING KEY</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>CURRENT VALUE</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>DESCRIPTION</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>LAST UPDATED</TableCell>
                <TableCell align="right" sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {settings && settings.length > 0 ? (
                settings.map(setting => (
                  <TableRow
                    key={setting.id || setting.key}
                    sx={{
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
                      borderColor: 'var(--bg-surface)',
                    }}
                  >
                    <TableCell sx={{ color: 'var(--accent-brand)', fontWeight: 750, fontSize: '0.88rem', fontFamily: 'monospace' }}>
                      {setting.key}
                    </TableCell>

                    <TableCell sx={{ color: 'var(--text-primary)', fontWeight: 650, fontSize: '0.86rem' }}>
                      {setting.value}
                    </TableCell>

                    <TableCell sx={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {setting.description || '—'}
                    </TableCell>

                    <TableCell sx={{ color: '#8491AA', fontSize: '0.8rem' }}>
                      {new Date(setting.updatedAt).toLocaleDateString()}
                    </TableCell>

                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenEdit(setting)}
                        startIcon={<EditOutlinedIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-secondary)',
                          textTransform: 'none',
                          fontSize: '0.78rem',
                          borderRadius: '8px',
                          '&:hover': { borderColor: 'var(--accent-brand)', color: 'var(--accent-brand)' },
                        }}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6, color: '#8491AA' }}>
                    No platform settings configured.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      {/* Edit Setting Dialog */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-strong)',
            borderRadius: '16px',
            color: 'var(--text-primary)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            Edit Setting
          </Typography>
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ color: 'var(--text-secondary)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography sx={{ color: 'var(--accent-brand)', fontFamily: 'monospace', fontSize: '0.9rem', fontWeight: 700 }}>
            {selectedSetting?.key}
          </Typography>

          <TextField
            label="Value"
            fullWidth
            required
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
          />

          <TextField
            label="Description"
            multiline
            rows={2}
            fullWidth
            value={editDesc}
            onChange={e => setEditDesc(e.target.value)}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenModal(false)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={updateMutation.isPending}
            sx={{
              bgcolor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 750,
              '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
            }}
          >
            {updateMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Save Setting'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

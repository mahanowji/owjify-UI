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
        <Typography variant="h4" fontWeight={850} sx={{ color: '#f2f5ef', letterSpacing: '-0.03em' }}>
          Platform Configuration & Settings
        </Typography>
        <Typography sx={{ color: '#899287', fontSize: '0.92rem', mt: 0.5 }}>
          Manage global application parameters, commission rates, and feature toggles.
        </Typography>
      </Box>

      <TableContainer
        sx={{
          bgcolor: '#111511',
          border: '1px solid #1f271e',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        {isLoading ? (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress sx={{ color: '#a3e635' }} />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: '#0c100d' }}>
              <TableRow>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>SETTING KEY</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>CURRENT VALUE</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>DESCRIPTION</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>LAST UPDATED</TableCell>
                <TableCell align="right" sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {settings && settings.length > 0 ? (
                settings.map(setting => (
                  <TableRow
                    key={setting.id || setting.key}
                    sx={{
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
                      borderColor: '#192019',
                    }}
                  >
                    <TableCell sx={{ color: '#a3e635', fontWeight: 750, fontSize: '0.88rem', fontFamily: 'monospace' }}>
                      {setting.key}
                    </TableCell>

                    <TableCell sx={{ color: '#f2f5ef', fontWeight: 650, fontSize: '0.86rem' }}>
                      {setting.value}
                    </TableCell>

                    <TableCell sx={{ color: '#899287', fontSize: '0.82rem' }}>
                      {setting.description || '—'}
                    </TableCell>

                    <TableCell sx={{ color: '#747f72', fontSize: '0.8rem' }}>
                      {new Date(setting.updatedAt).toLocaleDateString()}
                    </TableCell>

                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenEdit(setting)}
                        startIcon={<EditOutlinedIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          borderColor: '#29312a',
                          color: '#cfd7cb',
                          textTransform: 'none',
                          fontSize: '0.78rem',
                          borderRadius: '8px',
                          '&:hover': { borderColor: '#a3e635', color: '#a3e635' },
                        }}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6, color: '#747f72' }}>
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
            backgroundColor: '#111511',
            border: '1px solid #29312a',
            borderRadius: '16px',
            color: '#f2f5ef',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            Edit Setting
          </Typography>
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ color: '#899287' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography sx={{ color: '#a3e635', fontFamily: 'monospace', fontSize: '0.9rem', fontWeight: 700 }}>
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
          <Button onClick={() => setOpenModal(false)} sx={{ color: '#899287' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={updateMutation.isPending}
            sx={{
              bgcolor: '#a3e635',
              color: '#10140c',
              fontWeight: 750,
              '&:hover': { bgcolor: '#b8f45a' },
            }}
          >
            {updateMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Save Setting'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

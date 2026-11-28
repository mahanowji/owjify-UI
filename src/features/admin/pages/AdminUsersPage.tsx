import { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CloseIcon from '@mui/icons-material/Close'

import { useAdminUsers, useUpdateUserRole, useUpdateUserStatus } from '../hooks/useAdmin'
import type { AdminUserDto } from '../types/admin.types'
import type { AccountType } from '../../auth/types/auth.types'

const roleColorMap: Record<string, string> = {
  Admin: '#F27F9A',
  Operator: '#E6A56B',
  Professional: 'var(--accent-brand)',
  Customer: '#55C7D9',
}

export function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState<string>('All')
  const [activeFilter, setActiveFilter] = useState<string>('All')
  const [page, setPage] = useState(1)

  // Role Edit Dialog State
  const [selectedUser, setSelectedUser] = useState<AdminUserDto | null>(null)
  const [targetRole, setTargetRole] = useState<AccountType>('Customer')
  const [openRoleDialog, setOpenRoleDialog] = useState(false)

  const { data, isLoading, refetch } = useAdminUsers({
    searchTerm: searchTerm || undefined,
    role: selectedRole !== 'All' ? selectedRole : undefined,
    isActive: activeFilter === 'All' ? undefined : activeFilter === 'Active',
    pageNumber: page,
    pageSize: 10,
  })

  const updateRoleMutation = useUpdateUserRole()
  const updateStatusMutation = useUpdateUserStatus()

  const handleOpenRoleDialog = (user: AdminUserDto) => {
    setSelectedUser(user)
    setTargetRole(user.role)
    setOpenRoleDialog(true)
  }

  const handleSaveRole = async () => {
    if (!selectedUser) return
    await updateRoleMutation.mutateAsync({
      id: selectedUser.id,
      request: { newRole: targetRole },
    })
    setOpenRoleDialog(false)
    refetch()
  }

  const handleToggleStatus = async (user: AdminUserDto) => {
    await updateStatusMutation.mutateAsync({
      id: user.id,
      request: { isActive: !user.isActive },
    })
    refetch()
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
          User Directory & Roles
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Search, manage permissions, and supervise all registered platform members.
        </Typography>
      </Box>

      {/* Filter Toolbar */}
      <Box
        sx={{
          p: 2.5,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px',
          boxShadow: 'var(--card-shadow)',
          mb: 3,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
        }}
      >
        <TextField
          size="small"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={e => {
            setSearchTerm(e.target.value)
            setPage(1)
          }}
          sx={{ minWidth: 260, flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <Select
            value={selectedRole}
            onChange={e => {
              setSelectedRole(e.target.value)
              setPage(1)
            }}
            sx={{ bgcolor: 'background.default' }}
          >
            <MenuItem value="All">All Roles</MenuItem>
            <MenuItem value="Customer">Customer</MenuItem>
            <MenuItem value="Professional">Professional</MenuItem>
            <MenuItem value="Operator">Operator</MenuItem>
            <MenuItem value="Admin">Admin</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            value={activeFilter}
            onChange={e => {
              setActiveFilter(e.target.value)
              setPage(1)
            }}
            sx={{ bgcolor: 'background.default' }}
          >
            <MenuItem value="All">All Statuses</MenuItem>
            <MenuItem value="Active">Active Only</MenuItem>
            <MenuItem value="Inactive">Deactivated</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Table Container */}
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
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>MEMBER</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>CONTACT</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ROLE</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>JOINED DATE</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data?.items && data.items.length > 0 ? (
                data.items.map(u => (
                  <TableRow
                    key={u.id}
                    sx={{
                      '&:hover': { bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)') },
                      borderColor: 'divider',
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 38,
                            height: 38,
                            bgcolor: `color-mix(in srgb, ${roleColorMap[u.role] || 'var(--accent-brand)'} 12%, transparent)`,
                            color: roleColorMap[u.role] || 'var(--accent-brand)',
                            fontWeight: 750,
                            fontSize: '0.88rem',
                          }}
                        >
                          {u.fullName?.charAt(0) || 'U'}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.primary' }}>
                            {u.fullName}
                          </Typography>
                          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
                            ID: {u.id.substring(0, 8)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: '0.86rem', color: 'text.primary' }}>
                        {u.email}
                      </Typography>
                      {u.phoneNumber && (
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                          {u.phoneNumber}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={u.role}
                        size="small"
                        sx={{
                          fontWeight: 750,
                          fontSize: '0.72rem',
                          bgcolor: `color-mix(in srgb, ${roleColorMap[u.role] || 'var(--accent-brand)'} 10%, transparent)`,
                          color: roleColorMap[u.role] || 'var(--accent-brand)',
                          border: `1px solid color-mix(in srgb, ${roleColorMap[u.role] || 'var(--accent-brand)'} 24%, transparent)`,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                          checked={u.isActive}
                          onChange={() => handleToggleStatus(u)}
                          size="small"
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': {
                              color: 'var(--accent-brand)',
                            },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                              backgroundColor: 'var(--accent-brand)',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: '0.78rem', color: u.isActive ? 'var(--accent-brand)' : '#F27F9A', fontWeight: 600 }}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenRoleDialog(u)}
                        startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                        sx={{
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-secondary)',
                          textTransform: 'none',
                          fontSize: '0.78rem',
                          borderRadius: '8px',
                          '&:hover': { borderColor: 'var(--accent-brand)', color: 'var(--accent-brand)' },
                        }}
                      >
                        Change Role
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#8491AA' }}>
                    No users found matching current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Pagination
            count={data.totalPages}
            page={page}
            onChange={(_, val) => setPage(val)}
            sx={{
              '& .MuiPaginationItem-root': {
                color: 'var(--text-secondary)',
                '&.Mui-selected': { bgcolor: 'var(--accent-brand)', color: 'var(--accent-brand-contrast)', fontWeight: 750 },
              },
            }}
          />
        </Box>
      )}

      {/* Change Role Dialog */}
      <Dialog
        open={openRoleDialog}
        onClose={() => setOpenRoleDialog(false)}
        maxWidth="xs"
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
          <Typography variant="h6" fontWeight={750} color="text.primary">
            Modify Account Role
          </Typography>
          <IconButton onClick={() => setOpenRoleDialog(false)} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2 }}>
            Update permissions for <strong style={{ color: 'inherit' }}>{selectedUser?.fullName}</strong> ({selectedUser?.email}).
          </Typography>

          <FormControl fullWidth size="small">
            <Select
              value={targetRole}
              onChange={e => setTargetRole(e.target.value as AccountType)}
              sx={{ bgcolor: 'background.default' }}
            >
              <MenuItem value="Customer">Customer (Standard User)</MenuItem>
              <MenuItem value="Professional">Professional (Service Provider)</MenuItem>
              <MenuItem value="Operator">Operator (Moderator / Support)</MenuItem>
              <MenuItem value="Admin">Admin (Full System Privilege)</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenRoleDialog(false)} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveRole}
            variant="contained"
            disabled={updateRoleMutation.isPending}
            sx={{
              bgcolor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 750,
              '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
            }}
          >
            {updateRoleMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Confirm Role'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

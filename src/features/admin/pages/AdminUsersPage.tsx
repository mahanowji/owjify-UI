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
  Admin: '#fb7185',
  Operator: '#fb923c',
  Professional: '#a3e635',
  Customer: '#38bdf8',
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
        <Typography variant="h4" fontWeight={850} sx={{ color: '#f2f5ef', letterSpacing: '-0.03em' }}>
          User Directory & Roles
        </Typography>
        <Typography sx={{ color: '#899287', fontSize: '0.92rem', mt: 0.5 }}>
          Search, manage permissions, and supervise all registered platform members.
        </Typography>
      </Box>

      {/* Filter Toolbar */}
      <Box
        sx={{
          p: 2.5,
          bgcolor: '#111511',
          border: '1px solid #1f271e',
          borderRadius: '16px',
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
                <SearchIcon sx={{ color: '#687364', fontSize: 20 }} />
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
            sx={{ bgcolor: '#0c100d' }}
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
            sx={{ bgcolor: '#0c100d' }}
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
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>MEMBER</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>CONTACT</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>ROLE</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>STATUS</TableCell>
                <TableCell sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>JOINED DATE</TableCell>
                <TableCell align="right" sx={{ color: '#899287', fontWeight: 700, fontSize: '0.8rem' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data?.items && data.items.length > 0 ? (
                data.items.map(u => (
                  <TableRow
                    key={u.id}
                    sx={{
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
                      borderColor: '#192019',
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 38,
                            height: 38,
                            bgcolor: `${roleColorMap[u.role] || '#a3e635'}20`,
                            color: roleColorMap[u.role] || '#a3e635',
                            fontWeight: 750,
                            fontSize: '0.88rem',
                          }}
                        >
                          {u.fullName?.charAt(0) || 'U'}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#f2f5ef' }}>
                            {u.fullName}
                          </Typography>
                          <Typography sx={{ fontSize: '0.74rem', color: '#747f72' }}>
                            ID: {u.id.substring(0, 8)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: '0.86rem', color: '#cfd7cb' }}>
                        {u.email}
                      </Typography>
                      {u.phoneNumber && (
                        <Typography sx={{ fontSize: '0.75rem', color: '#747f72' }}>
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
                          bgcolor: `${roleColorMap[u.role] || '#a3e635'}18`,
                          color: roleColorMap[u.role] || '#a3e635',
                          border: `1px solid ${roleColorMap[u.role] || '#a3e635'}30`,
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
                              color: '#a3e635',
                            },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                              backgroundColor: '#a3e635',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: '0.78rem', color: u.isActive ? '#a3e635' : '#fb7185', fontWeight: 600 }}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: '0.82rem', color: '#899287' }}>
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
                          borderColor: '#29312a',
                          color: '#cfd7cb',
                          textTransform: 'none',
                          fontSize: '0.78rem',
                          borderRadius: '8px',
                          '&:hover': { borderColor: '#a3e635', color: '#a3e635' },
                        }}
                      >
                        Change Role
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#747f72' }}>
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
                color: '#899287',
                '&.Mui-selected': { bgcolor: '#a3e635', color: '#10140c', fontWeight: 750 },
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
            backgroundColor: '#111511',
            border: '1px solid #29312a',
            borderRadius: '16px',
            color: '#f2f5ef',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            Modify Account Role
          </Typography>
          <IconButton onClick={() => setOpenRoleDialog(false)} size="small" sx={{ color: '#899287' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ color: '#899287', fontSize: '0.88rem', mb: 2 }}>
            Update permissions for <strong style={{ color: '#f2f5ef' }}>{selectedUser?.fullName}</strong> ({selectedUser?.email}).
          </Typography>

          <FormControl fullWidth size="small">
            <Select
              value={targetRole}
              onChange={e => setTargetRole(e.target.value as AccountType)}
              sx={{ bgcolor: '#0c100d' }}
            >
              <MenuItem value="Customer">Customer (Standard User)</MenuItem>
              <MenuItem value="Professional">Professional (Service Provider)</MenuItem>
              <MenuItem value="Operator">Operator (Moderator / Support)</MenuItem>
              <MenuItem value="Admin">Admin (Full System Privilege)</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenRoleDialog(false)} sx={{ color: '#899287' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveRole}
            variant="contained"
            disabled={updateRoleMutation.isPending}
            sx={{
              bgcolor: '#a3e635',
              color: '#10140c',
              fontWeight: 750,
              '&:hover': { bgcolor: '#b8f45a' },
            }}
          >
            {updateRoleMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Confirm Role'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

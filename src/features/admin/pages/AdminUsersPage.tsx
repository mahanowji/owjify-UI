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
  Divider,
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
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import StarIcon from '@mui/icons-material/Star'

import { useAdminUsers, useUpdateUserRole, useUpdateUserStatus, useUserDetail } from '../hooks/useAdmin'
import type { AdminUserDto } from '../types/admin.types'
import type { AccountType } from '../../auth/types/auth.types'

const roleColorMap: Record<string, string> = {
  Admin: '#fb7185',
  Operator: '#fb923c',
  Professional: '#8B5CF6',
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

  // User Profile Detail Modal State
  const [detailUserId, setDetailUserId] = useState<string | null>(null)
  const { data: userProfileDetail, isLoading: isLoadingDetail } = useUserDetail(detailUserId || undefined)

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

  const handleOpenDetailModal = (userId: string) => {
    setDetailUserId(userId)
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
            <CircularProgress sx={{ color: '#8B5CF6' }} />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--text-primary)') }}>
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
                      '&:hover': { bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--hover-overlay)' : 'var(--hover-overlay)') },
                      borderColor: 'divider',
                    }}
                  >
                    <TableCell>
                      <Box
                        onClick={() => handleOpenDetailModal(u.id)}
                        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
                      >
                        <Avatar
                          sx={{
                            width: 38,
                            height: 38,
                            bgcolor: `${roleColorMap[u.role] || '#8B5CF6'}20`,
                            color: roleColorMap[u.role] || '#8B5CF6',
                            fontWeight: 750,
                            fontSize: '0.88rem',
                          }}
                        >
                          {u.fullName?.charAt(0) || 'U'}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.primary', '&:hover': { color: '#8B5CF6' } }}>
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
                          bgcolor: `${roleColorMap[u.role] || '#8B5CF6'}18`,
                          color: roleColorMap[u.role] || '#8B5CF6',
                          border: `1px solid ${roleColorMap[u.role] || '#8B5CF6'}30`,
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
                              color: '#8B5CF6',
                            },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                              backgroundColor: '#8B5CF6',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: '0.78rem', color: u.isActive ? '#8B5CF6' : '#fb7185', fontWeight: 600 }}>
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
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => handleOpenDetailModal(u.id)}
                          startIcon={<PersonOutlineIcon sx={{ fontSize: 15 }} />}
                          sx={{
                            color: 'text.primary',
                            textTransform: 'none',
                            fontSize: '0.78rem',
                            '&:hover': { color: '#38bdf8' },
                          }}
                        >
                          Profile
                        </Button>

                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleOpenRoleDialog(u)}
                          startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                          sx={{
                            borderColor: 'var(--border-control)',
                            color: 'var(--text-secondary)',
                            textTransform: 'none',
                            fontSize: '0.78rem',
                            borderRadius: '8px',
                            '&:hover': { borderColor: '#8B5CF6', color: '#8B5CF6' },
                          }}
                        >
                          Role
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: 'var(--text-muted)' }}>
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
                '&.Mui-selected': { bgcolor: '#8B5CF6', color: '#FFFFFF', fontWeight: 750 },
              },
            }}
          />
        </Box>
      )}

      {/* User Profile Detail Modal */}
      <Dialog
        open={!!detailUserId}
        onClose={() => setDetailUserId(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--card-shadow)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonOutlineIcon sx={{ color: '#38bdf8' }} />
            <Typography variant="h6" fontWeight={800}>
              User Profile Overview
            </Typography>
          </Box>
          <IconButton onClick={() => setDetailUserId(null)} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ borderColor: 'divider' }}>
          {isLoadingDetail ? (
            <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress sx={{ color: '#38bdf8' }} />
            </Box>
          ) : userProfileDetail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Header Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  src={userProfileDetail.avatarUrl}
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: '#38bdf8',
                    color: '#0f172a',
                    fontWeight: 800,
                    fontSize: '1.5rem',
                  }}
                >
                  {userProfileDetail.fullName?.charAt(0) || 'U'}
                </Avatar>

                <Box>
                  <Typography variant="h6" fontWeight={800} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                    {userProfileDetail.fullName}
                  </Typography>
                  <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', mt: 0.3 }}>
                    {userProfileDetail.email}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 0.8 }}>
                    <Chip
                      label={String(userProfileDetail.accountType)}
                      size="small"
                      sx={{
                        bgcolor: `${roleColorMap[userProfileDetail.accountType] || '#38bdf8'}18`,
                        color: roleColorMap[userProfileDetail.accountType] || '#38bdf8',
                        fontWeight: 700,
                        fontSize: '0.72rem',
                      }}
                    />
                    <Chip
                      label={userProfileDetail.isActive ? 'Active' : 'Disabled'}
                      size="small"
                      sx={{
                        bgcolor: userProfileDetail.isActive ? 'rgba(139, 92, 246, 0.12)' : 'rgba(251, 113, 133, 0.12)',
                        color: userProfileDetail.isActive ? '#8B5CF6' : '#fb7185',
                        fontWeight: 700,
                        fontSize: '0.72rem',
                      }}
                    />
                    {userProfileDetail.isEmailVerified && (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: '#8B5CF6' }} />}
                        label="Verified Email"
                        size="small"
                        sx={{
                          bgcolor: 'rgba(139, 92, 246, 0.12)',
                          color: '#8B5CF6',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                        }}
                      />
                    )}
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ borderColor: 'divider' }} />

              {/* Personal Info Grid */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 2,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--bg-panel)'),
                  p: 2,
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Phone Number
                  </Typography>
                  <Typography sx={{ fontSize: '0.86rem', color: 'text.primary', mt: 0.3 }}>
                    {userProfileDetail.phoneNumber || 'Not provided'}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Location
                  </Typography>
                  <Typography sx={{ fontSize: '0.86rem', color: 'text.primary', mt: 0.3 }}>
                    {userProfileDetail.location || 'Not provided'}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    Member Since
                  </Typography>
                  <Typography sx={{ fontSize: '0.86rem', color: 'text.primary', mt: 0.3 }}>
                    {new Date(userProfileDetail.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                    User ID
                  </Typography>
                  <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace', mt: 0.3 }}>
                    {userProfileDetail.userId}
                  </Typography>
                </Box>
              </Box>

              {/* Bio */}
              {userProfileDetail.bio && (
                <Box>
                  <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                    Biography
                  </Typography>
                  <Typography sx={{ fontSize: '0.88rem', color: 'text.primary', lineHeight: 1.45 }}>
                    {userProfileDetail.bio}
                  </Typography>
                </Box>
              )}

              {/* Professional Profile Section if applicable */}
              {userProfileDetail.professionalProfile && (
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontSize: '0.78rem', color: '#8B5CF6', fontWeight: 800, textTransform: 'uppercase', mb: 1 }}>
                    Professional Profile
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <StarIcon sx={{ color: '#facc15', fontSize: 16 }} />
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: 'text.primary' }}>
                        {userProfileDetail.professionalProfile.averageRating.toFixed(1)} ({userProfileDetail.professionalProfile.totalReviews} reviews)
                      </Typography>
                    </Box>
                    <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                      Completed Jobs: <strong>{userProfileDetail.professionalProfile.completedJobs}</strong>
                    </Typography>
                    <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                      Experience: <strong>{userProfileDetail.professionalProfile.experienceYears} Years</strong>
                    </Typography>
                  </Box>

                  {userProfileDetail.professionalProfile.skills && userProfileDetail.professionalProfile.skills.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                      {userProfileDetail.professionalProfile.skills.map(s => (
                        <Chip
                          key={s.skillId}
                          label={`${s.skillName} (${s.yearsOfExperience}y)`}
                          size="small"
                          sx={{ fontSize: '0.72rem', bgcolor: 'rgba(139, 92, 246, 0.1)', color: '#8B5CF6' }}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          ) : (
            <Typography sx={{ py: 3, textAlign: 'center', color: 'text.secondary' }}>
              Unable to load user profile details.
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailUserId(null)} sx={{ color: 'text.secondary' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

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
              bgcolor: '#8B5CF6',
              color: '#FFFFFF',
              fontWeight: 750,
              '&:hover': { bgcolor: '#A78BFA' },
            }}
          >
            {updateRoleMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Confirm Role'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}


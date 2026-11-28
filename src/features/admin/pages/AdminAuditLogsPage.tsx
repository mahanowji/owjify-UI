
import { useState } from 'react'
import {
  Box,
  CircularProgress,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material'

import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined'
import { useAdminAuditLogs } from '../hooks/useAdmin'

export function AdminAuditLogsPage() {
  const [entityFilter, setEntityFilter] = useState('')
  const [userEmailFilter, setUserEmailFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useAdminAuditLogs({
    userEmail: userEmailFilter.trim() || undefined,
    entityName: entityFilter.trim() || undefined,
    pageNumber: page,
    pageSize: 15,
  })

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3.5 }}>
        <Typography
          variant="h4"
          fontWeight={800}
          sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}
        >
          Audit Logs
        </Typography>

        <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
          Review administrative activities and system changes.
        </Typography>
      </Box>

      {/* Filters */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          mb: 3,
        }}
      >
        <TextField
          size="small"
          placeholder="Search by User Email..."
          value={userEmailFilter}
          onChange={e => {
            setUserEmailFilter(e.target.value)
            setPage(1)
          }}
          sx={{ minWidth: 280, flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonSearchOutlinedIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          size="small"
          placeholder="Search by Entity Name..."
          value={entityFilter}
          onChange={e => {
            setEntityFilter(e.target.value)
            setPage(1)
          }}
          sx={{ minWidth: 280, flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlinedIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Audit Table */}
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
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                {['TIMESTAMP', 'PERFORMED BY', 'ACTION', 'TARGET ENTITY', 'IP ADDRESS'].map(header => (
                  <TableCell
                    key={header}
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {data?.items?.length ? (
                data.items.map(log => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 650, fontSize: '0.86rem' }}>
                      {log.userEmail ||
                        (log.userId
                          ? `User: ${log.userId.substring(0, 8)}...`
                          : 'System Daemon')}
                    </TableCell>

                    <TableCell sx={{ color: 'primary.main', fontWeight: 700, fontSize: '0.85rem' }}>
                      {log.action}
                    </TableCell>

                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                      {log.entityName} #{log.entityId?.substring(0, 8)}
                    </TableCell>

                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {log.ipAddress || '127.0.0.1'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}
                  >
                    No audit records found.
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
            color="primary"
          />
        </Box>
      )}
    </Box>
  )
}

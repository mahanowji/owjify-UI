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
} from '@mui/material'

import { useAdminAuditLogs } from '../hooks/useAdmin'

export function AdminAuditLogsPage() {
  const [entityFilter, setEntityFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useAdminAuditLogs({
    entityName: entityFilter || undefined,
    pageNumber: page,
    pageSize: 15,
  })

  return (
    <Box>
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            System Audit Trail
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
            Tamper-evident record of administrative events, role changes, and system modifications.
          </Typography>
        </Box>

        <TextField
          size="small"
          placeholder="Filter by entity (e.g. User, Category)..."
          value={entityFilter}
          onChange={e => {
            setEntityFilter(e.target.value)
            setPage(1)
          }}
          sx={{ minWidth: 260 }}
        />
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
            <CircularProgress sx={{ color: '#8B5CF6' }} />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: theme => (theme.palette.mode === 'dark' ? 'var(--bg-panel)' : 'var(--text-primary)') }}>
              <TableRow>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>TIMESTAMP</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 700, fontSize: '0.8rem' }}>PERFORMED BY</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>ACTION</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>TARGET ENTITY</TableCell>
                <TableCell sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem' }}>IP ADDRESS</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data?.items && data.items.length > 0 ? (
                data.items.map(log => (
                  <TableRow
                    key={log.id}
                    sx={{
                      '&:hover': { bgcolor: 'var(--hover-overlay)' },
                      borderColor: 'var(--border-app)',
                    }}
                  >
                    <TableCell sx={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>

                    <TableCell sx={{ color: 'var(--text-primary)', fontWeight: 650, fontSize: '0.86rem' }}>
                      {log.userEmail || (log.userId ? `User: ${log.userId.substring(0, 8)}...` : 'System Daemon')}
                    </TableCell>

                    <TableCell sx={{ color: '#8B5CF6', fontWeight: 700, fontSize: '0.85rem' }}>
                      {log.action}
                    </TableCell>

                    <TableCell sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {log.entityName} <span style={{ color: 'var(--text-muted)' }}>#{log.entityId?.substring(0, 8)}</span>
                    </TableCell>

                    <TableCell sx={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {log.ipAddress || '127.0.0.1'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6, color: 'var(--text-muted)' }}>
                    No audit records registered yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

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
    </Box>
  )
}

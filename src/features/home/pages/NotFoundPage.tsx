import { Button, Stack, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <Stack spacing={2} alignItems="center">
      <Typography variant="h3">404</Typography>
      <Typography>The page was not found</Typography>
      <Button component={Link} to="/" variant="contained">Return to Home</Button>
    </Stack>
  )
}

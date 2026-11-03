import { Alert, Button, Stack, Typography } from '@mui/material'

export function HomePage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" fontWeight={700}>شروع Owjify</Typography>
      <Typography color="text.secondary">
        ساختار اولیه فرانت‌اند آماده است. از اینجا قابلیت‌ها را مرحله‌به‌مرحله می‌سازیم.
      </Typography>
      <Alert severity="info">
        مرورگر باید فقط به API داخلی (BFF) درخواست بفرستد؛ نه به API اصلی بک‌اند.
      </Alert>
      <Button variant="contained" sx={{ alignSelf: 'flex-start' }}>
        اولین صفحه
      </Button>
    </Stack>
  )
}

import axios from 'axios'

// فقط مسیر API داخلی/هم‌مبدأ در مرورگر.
// آدرس API اصلی نباید در VITE_* یا bundle فرانت‌اند قرار بگیرد.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

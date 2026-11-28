# OWJIFY Frontend — Authentication & Admin Control Center

Comprehensive React 19 + TypeScript + Vite + Material UI frontend for the OWJIFY marketplace platform, featuring the complete Authentication lifecycle and a robust Administrator Operations Console.

---

## 🎨 Design & Visual Identity

Strictly preserves the original dark and vibrant lime aesthetic:
- **Primary Accent:** `#a3e635` / `#8bcc2b`
- **Dark Backgrounds:** `#090b09`, `#0d110d`, `#111511`
- **Card & Surface Borders:** `#1f271e`, `#29312a`
- **Typography:** Inter / system font hierarchy, crisp contrast, custom SVG branding, responsive layouts.

---

## 🚀 Key Features

### 1. Authentication Suite (`/features/auth`)
- **User Registration (`/register`):** Customer & Professional registration with form validations.
- **Email Verification (`/verify-email`):** 6-digit confirmation code verification wired to `/api/v1/auth/confirm-email`.
- **User Login (`/login`):** Email + password login, JWT Bearer token acquisition, and auto-redirect to `/admin` if the authenticated user has the `Admin` role.
- **Forgot Password (`/forgot-password`):** Dispatches reset instructions via `/api/v1/auth/forgot-password`.
- **Reset Password (`/reset-password`):** Secure token-based password reset via `/api/v1/auth/reset-password`.
- **Change Password:** In-app modal accessible from the user portal via `/api/v1/auth/change-password`.
- **Silent Token Rotation:** Automatic Axios interceptor refreshes access tokens via `/api/v1/auth/refresh-token` upon 401 expiration.
- **Session Revocation / Logout:** Calls `/api/v1/auth/revoke-token` and purges client credentials.
- **Customer to Professional Upgrade:** Modal workflow allowing customer accounts to transition to service professionals (`/api/v1/auth/convert-to-professional`).

### 2. Admin Operations Console (`/admin`)
- **Route Guarding (`AdminRoute`):** Protects all admin subroutes; automatically redirects unauthenticated users to `/login` and non-admin users to an Access Denied barrier.
- **Admin Layout (`AdminLayout`):** Navigation sidebar with real-time server indicator, admin profile info, quick link to marketplace, and responsive mobile drawer.
- **Admin Dashboard (`/admin`):** Live platform metrics (total accounts, professionals, ads, service requests, pending verifications, support tickets) with auto-refresh.
- **User Directory & Roles (`/admin/users`):** Full table with search, role filters (`Customer`, `Professional`, `Operator`, `Admin`), status toggles (active/disabled), and dynamic role modification dialog.
- **Professional Verifications (`/admin/verifications`):** Review identity documents, licenses, and credentials with status actions (`Approved` / `Rejected`) and reviewer feedback notes.
- **Taxonomy Management (`/admin/categories`):** Manage categories and subcategories, display order, visibility switches, and add/remove specialized skills and tags.
- **Audit Logs (`/admin/audit-logs`):** Tamper-evident record of administrative events, role changes, target entities, IP addresses, and timestamps.
- **Platform Configuration (`/admin/settings`):** Global application settings and commission parameters.

---

## 🛠️ Technology Stack

- **React 19**
- **TypeScript 5.8**
- **Vite 7**
- **Material UI (MUI) v6**
- **TanStack React Query v5**
- **Axios with Bearer & Refresh Interceptors**
- **React Router v7**
- **SCSS / Emotion**

---

## 📦 How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Run development server (port 5173)
npm run dev

# 3. Build for production
npm run build
```

### Backend Proxy
During development, requests to `/api` and `/api/v1` are automatically proxied via `vite.config.ts` to `http://localhost:5000` (or `https://localhost:7121`).

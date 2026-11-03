# OWJIFY — Register & Email Verification

A focused React + TypeScript frontend for the OWJIFY registration and email-verification flow.

## Stack

- React + TypeScript + Vite
- Material UI (MUI)
- TanStack React Query
- Axios
- React Router
- SCSS

## Run locally

```bash
npm install
npm run dev
```

The Vite development server proxies `/api/*` requests to `https://localhost:7121`. Start the ASP.NET Core API on that address before testing registration and verification. The browser calls same-origin paths; the backend origin is configured only in the Vite development server.

## Allowed API calls

This project contains only these two API calls:

- `POST /api/v1/Auth/register`
- `POST /api/v1/Auth/confirm-email`

No mock data or simulated success responses are used.

## Request contracts

Registration sends:

```json
{
  "fullName": "...",
  "email": "...",
  "password": "...",
  "confirmPassword": "...",
  "accountType": "Customer"
}
```

`accountType` can be `Customer` or `Professional`.

Email confirmation currently sends:

```json
{
  "email": "...",
  "code": "123456"
}
```

**Backend contract check required:** the exact Confirm Email DTO was not included in the frontend starter files. Confirm that the ASP.NET Core Confirm Email DTO uses these exact property names (`email` and `code`). If its DTO differs, update `ConfirmEmailRequest` and the object passed in `VerifyEmailPage.tsx` to match it. Also confirm whether `AccountType` is configured to accept enum strings; otherwise send the backend enum numeric values. The API endpoint itself is already wired to the requested URL.

## Important deployment note

The Vite proxy is for local development only. For production, route `/api` through your server-side BFF/reverse proxy to `https://localhost:7121` (or the deployed API origin). Do not put private backend credentials in `VITE_*` variables.

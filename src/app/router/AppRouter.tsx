import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/HomePage'
import { RegisterPage } from '../../features/auth/pages/RegisterPage'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { VerifyEmailPage } from '../../features/auth/pages/VerifyEmailPage'
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage'
import { NotFoundPage } from '../../features/home/pages/NotFoundPage'

import { AdminRoute } from '../../features/admin/components/AdminRoute'
import { AdminLayout } from '../../features/admin/layout/AdminLayout'
import { AdminDashboardPage } from '../../features/admin/pages/AdminDashboardPage'
import { AdminUsersPage } from '../../features/admin/pages/AdminUsersPage'
import { AdminVerificationsPage } from '../../features/admin/pages/AdminVerificationsPage'
import { AdminCategoriesPage } from '../../features/admin/pages/AdminCategoriesPage'
import { AdminAuditLogsPage } from '../../features/admin/pages/AdminAuditLogsPage'
import { AdminSettingsPage } from '../../features/admin/pages/AdminSettingsPage'
import { AdminReportsPage } from '../../features/admin/pages/AdminReportsPage'
import { AdminSupportPage } from '../../features/admin/pages/AdminSupportPage'
import { AdminProfilePage } from '../../features/admin/pages/AdminProfilePage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public / Core Portal Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Admin Console Routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="verifications" element={<AdminVerificationsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="support" element={<AdminSupportPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        {/* 404 Catch-all */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

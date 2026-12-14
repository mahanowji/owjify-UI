import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/HomePage'
import { MarketplaceExplorePage } from '../../features/marketplace/pages/MarketplaceExplorePage'
import { AdvertisementDetailPage } from '../../features/marketplace/pages/AdvertisementDetailPage'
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

import { OperatorRoute } from '../../features/operator/components/OperatorRoute'
import { OperatorLayout } from '../../features/operator/layout/OperatorLayout'
import { OperatorDashboardPage } from '../../features/operator/pages/OperatorDashboardPage'
import { OperatorAdvertisementsPage } from '../../features/operator/pages/OperatorAdvertisementsPage'
import { OperatorSupportPage } from '../../features/operator/pages/OperatorSupportPage'
import { OperatorReportsPage } from '../../features/operator/pages/OperatorReportsPage'
import { OperatorProfilePage } from '../../features/operator/pages/OperatorProfilePage'

import { CustomerRoute } from '../../features/customer/components/CustomerRoute'
import { CustomerLayout } from '../../features/customer/layout/CustomerLayout'
import { CustomerDashboardPage } from '../../features/customer/pages/CustomerDashboardPage'
import { CustomerChatsPage } from '../../features/customer/pages/CustomerChatsPage'
import { CustomerFavoritesPage } from '../../features/customer/pages/CustomerFavoritesPage'
import { CustomerSupportPage } from '../../features/customer/pages/CustomerSupportPage'
import { CustomerProfilePage } from '../../features/customer/pages/CustomerProfilePage'

import { ProfessionalRoute } from '../../features/professional/components/ProfessionalRoute'
import { ProfessionalLayout } from '../../features/professional/layout/ProfessionalLayout'
import { ProfessionalDashboardPage } from '../../features/professional/pages/ProfessionalDashboardPage'
import { ProfessionalAdvertisementsPage } from '../../features/professional/pages/ProfessionalAdvertisementsPage'
import { ProfessionalChatsPage } from '../../features/professional/pages/ProfessionalChatsPage'
import { ProfessionalVerificationPage } from '../../features/professional/pages/ProfessionalVerificationPage'
import { ProfessionalProfilePage } from '../../features/professional/pages/ProfessionalProfilePage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public / Core Portal Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<MarketplaceExplorePage />} />
        <Route path="/search" element={<MarketplaceExplorePage />} />
        <Route path="/ad/:id" element={<AdvertisementDetailPage />} />
        <Route path="/advertisements/:id" element={<AdvertisementDetailPage />} />
        <Route path="/marketplace/ad/:id" element={<AdvertisementDetailPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Customer / Client Portal Routes */}
        <Route path="/dashboard" element={<CustomerRoute />}>
          <Route element={<CustomerLayout />}>
            <Route index element={<CustomerDashboardPage />} />
            <Route path="chats" element={<CustomerChatsPage />} />
            <Route path="favorites" element={<CustomerFavoritesPage />} />
            <Route path="requests" element={<Navigate to="/dashboard/favorites" replace />} />
            <Route path="support" element={<CustomerSupportPage />} />
            <Route path="reports" element={<Navigate to="/dashboard/support?tab=reports" replace />} />
            <Route path="profile" element={<CustomerProfilePage />} />
          </Route>
        </Route>

        {/* Protected Professional Studio Routes */}
        <Route path="/pro" element={<ProfessionalRoute />}>
          <Route element={<ProfessionalLayout />}>
            <Route index element={<ProfessionalDashboardPage />} />
            <Route path="advertisements" element={<ProfessionalAdvertisementsPage />} />
            <Route path="chats" element={<ProfessionalChatsPage />} />
            <Route path="requests" element={<Navigate to="/pro/chats" replace />} />
            <Route path="verification" element={<ProfessionalVerificationPage />} />
            <Route path="profile" element={<ProfessionalProfilePage />} />
          </Route>
        </Route>

        {/* Protected Operator Helpdesk Routes */}
        <Route path="/operator" element={<OperatorRoute />}>
          <Route element={<OperatorLayout />}>
            <Route index element={<OperatorDashboardPage />} />
            <Route path="advertisements" element={<OperatorAdvertisementsPage />} />
            <Route path="support" element={<OperatorSupportPage />} />
            <Route path="reports" element={<OperatorReportsPage />} />
            <Route path="profile" element={<OperatorProfilePage />} />
          </Route>
        </Route>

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

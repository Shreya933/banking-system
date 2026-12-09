import { Navigate, createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AuthLayout } from '@/layouts/AuthLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ManagerLayout } from '@/layouts/ManagerLayout'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { LandingPage } from '@/features/public/pages/LandingPage'
import { AboutPage } from '@/features/public/pages/AboutPage'
import { ServicesPage } from '@/features/public/pages/ServicesPage'
import { PersonalBankingPage } from '@/features/public/pages/PersonalBankingPage'
import { BusinessBankingPage } from '@/features/public/pages/BusinessBankingPage'
import { ContactPage } from '@/features/public/pages/ContactPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { DashboardPage } from '@/features/admin/pages/DashboardPage'
import { UserManagementPage } from '@/features/admin/pages/UserManagementPage'
import { BranchManagementPage } from '@/features/admin/pages/BranchManagementPage'
import { EmployeeManagementPage } from '@/features/admin/pages/EmployeeManagementPage'
import { AccountManagementPage } from '@/features/admin/pages/AccountManagementPage'
import { TransactionsManagementPage } from '@/features/admin/pages/TransactionsManagementPage'
import { LoanManagementPage } from '@/features/admin/pages/LoanManagementPage'
import { CardManagementPage } from '@/features/admin/pages/CardManagementPage'
import { FundTransferManagementPage } from '@/features/admin/pages/FundTransferManagementPage'
import { KycVerificationPage } from '@/features/admin/pages/KycVerificationPage'
import { ReportsAnalyticsPage } from '@/features/admin/pages/ReportsAnalyticsPage'
import { SecurityAuditPage } from '@/features/admin/pages/SecurityAuditPage'
import { NotificationsPage } from '@/features/admin/pages/NotificationsPage'
import { SettingsConfigurationPage } from '@/features/admin/pages/SettingsConfigurationPage'
import { SupportComplaintsPage } from '@/features/admin/pages/SupportComplaintsPage'
import { BankManagementPage } from '@/features/admin/pages/BankManagementPage'
import { ManagerDashboardPage } from '@/features/branch-manager/pages/ManagerDashboardPage'
import { BranchOperationsPage } from '@/features/branch-manager/pages/BranchOperationsPage'
import { CustomerServicePage } from '@/features/branch-manager/pages/CustomerServicePage'
import { ManagerReportsPage } from '@/features/branch-manager/pages/ManagerReportsPage'
import { ManagerNotificationsPage } from '@/features/branch-manager/pages/ManagerNotificationsPage'
import { ManagerSettingsPage } from '@/features/branch-manager/pages/ManagerSettingsPage'
import { CustomerDashboardPage } from '@/features/customer/pages/CustomerDashboardPage'
import { MyAccountsPage } from '@/features/customer/pages/MyAccountsPage'
import { CustomerTransactionsPage } from '@/features/customer/pages/CustomerTransactionsPage'
import { TransfersPage } from '@/features/customer/pages/TransfersPage'
import { CustomerLoansPage } from '@/features/customer/pages/CustomerLoansPage'
import { CustomerCardsPage } from '@/features/customer/pages/CustomerCardsPage'
import { CustomerProfilePage } from '@/features/customer/pages/CustomerProfilePage'
import { CustomerSupportPage } from '@/features/customer/pages/CustomerSupportPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'services', element: <ServicesPage /> },
      { path: 'personal-banking', element: <PersonalBankingPage /> },
      { path: 'business-banking', element: <BusinessBankingPage /> },
      { path: 'contact', element: <ContactPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'register/:role', element: <RegisterPage /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'users', element: <UserManagementPage /> },
          { path: 'branches', element: <BranchManagementPage /> },
          { path: 'employees', element: <EmployeeManagementPage /> },
          { path: 'accounts', element: <AccountManagementPage /> },
          { path: 'transactions', element: <TransactionsManagementPage /> },
          { path: 'loans', element: <LoanManagementPage /> },
          { path: 'cards', element: <CardManagementPage /> },
          { path: 'fund-transfers', element: <FundTransferManagementPage /> },
          { path: 'kyc', element: <KycVerificationPage /> },
          { path: 'reports', element: <ReportsAnalyticsPage /> },
          { path: 'security', element: <SecurityAuditPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'settings', element: <SettingsConfigurationPage /> },
          { path: 'support', element: <SupportComplaintsPage /> },
          { path: 'banks', element: <BankManagementPage /> },
        ],
      },
    ],
  },
  {
    path: '/manager',
    element: <ProtectedRoute allowedRoles={['manager']} />,
    children: [
      {
        element: <ManagerLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <ManagerDashboardPage /> },
          { path: 'operations', element: <BranchOperationsPage /> },
          { path: 'customers', element: <CustomerServicePage /> },
          { path: 'reports', element: <ManagerReportsPage /> },
          { path: 'notifications', element: <ManagerNotificationsPage /> },
          { path: 'settings', element: <ManagerSettingsPage /> },
        ],
      },
    ],
  },
  {
    path: '/customer',
    element: <ProtectedRoute allowedRoles={['customer']} />,
    children: [
      {
        element: <CustomerLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <CustomerDashboardPage /> },
          { path: 'accounts', element: <MyAccountsPage /> },
          { path: 'transactions', element: <CustomerTransactionsPage /> },
          { path: 'transfers', element: <TransfersPage /> },
          { path: 'loans', element: <CustomerLoansPage /> },
          { path: 'cards', element: <CustomerCardsPage /> },
          { path: 'profile', element: <CustomerProfilePage /> },
          { path: 'support', element: <CustomerSupportPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

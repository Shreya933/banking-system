export const PUBLIC_ROUTES = {
  home: '/',
  about: '/about',
  services: '/services',
  personalBanking: '/personal-banking',
  businessBanking: '/business-banking',
  contact: '/contact',
  login: '/login',
  register: '/register',
  registerAdmin: '/register/admin',
  registerManager: '/register/manager',
  registerCustomer: '/register/customer',
} as const

export const ADMIN_ROUTES = {
  dashboard: '/admin/dashboard',
  users: '/admin/users',
  branches: '/admin/branches',
  employees: '/admin/employees',
  accounts: '/admin/accounts',
  transactions: '/admin/transactions',
  loans: '/admin/loans',
  cards: '/admin/cards',
  fundTransfers: '/admin/fund-transfers',
  kyc: '/admin/kyc',
  reports: '/admin/reports',
  security: '/admin/security',
  notifications: '/admin/notifications',
  settings: '/admin/settings',
  support: '/admin/support',
  banks: '/admin/banks',
} as const

export const MANAGER_ROUTES = {
  dashboard: '/manager/dashboard',
  operations: '/manager/operations',
  customers: '/manager/customers',
  reports: '/manager/reports',
  notifications: '/manager/notifications',
  settings: '/manager/settings',
} as const

export const CUSTOMER_ROUTES = {
  dashboard: '/customer/dashboard',
  accounts: '/customer/accounts',
  transactions: '/customer/transactions',
  transfers: '/customer/transfers',
  loans: '/customer/loans',
  cards: '/customer/cards',
  profile: '/customer/profile',
  support: '/customer/support',
} as const

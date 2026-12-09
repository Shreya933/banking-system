export type UserRole = 'admin' | 'manager' | 'customer'
export type EntityStatus = 'Active' | 'Inactive' | 'Pending' | 'Suspended'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarInitials: string
  bankId?: string
  branchId?: string
  customerId?: string
}

export interface DemoAccount {
  email: string
  password: string
  user: AuthUser
}

export interface Bank {
  id: string
  name: string
  code: string
  contactEmail: string
  contactPhone: string
  address: string
  status: EntityStatus
  branches: number
  customers: number
}

export interface Branch {
  id: string
  bankId: string
  bankName: string
  name: string
  code: string
  city: string
  zone: string
  address: string
  manager: string
  employees: number
  status: string
  hours: string
}

export interface PlatformUser {
  id: string
  name: string
  email: string
  role: string
  bankId: string
  bankName: string
  branchId?: string
  branch: string
  status: string
}

export interface Employee {
  id: string
  name: string
  designation: string
  bankId: string
  bankName: string
  branchId: string
  branch: string
  email: string
  status: string
}

export interface AccountRecord {
  id: string
  maskedNumber: string
  customerId: string
  customer: string
  bankId: string
  bankName: string
  branchId: string
  branch: string
  type: string
  balance: number
  status: string
  openedOn: string
}

export interface TransactionRecord {
  id: string
  bankId: string
  bankName: string
  accountId: string
  sourceAccount: string
  destinationAccount: string
  type: string
  amount: number
  date: string
  status: string
  description?: string
  customerId?: string
}

export interface LoanRecord {
  id: string
  bankId: string
  bankName: string
  customerId: string
  applicant: string
  category: string
  amount: number
  interestRate: number
  appliedOn: string
  status: string
  outstanding?: number
  emi?: number
}

export interface CardRecord {
  id: string
  bankId: string
  bankName: string
  customerId: string
  holder: string
  type: string
  network: string
  last4: string
  expiry: string
  status: string
  limit?: number
}

export interface FundTransferRecord {
  id: string
  bankId: string
  bankName: string
  sender: string
  receiver: string
  amount: number
  mode: string
  status: string
  date: string
}

export interface KycRecord {
  id: string
  bankId: string
  bankName: string
  customerId: string
  customer: string
  document: string
  submittedOn: string
  status: string
}

export interface ComplaintRecord {
  id: string
  bankId: string
  bankName: string
  customerId: string
  customer: string
  subject: string
  category: string
  priority: string
  status: string
  updated: string
}

export interface NotificationRecord {
  id: string
  title: string
  category: string
  time: string
  read: boolean
  bankId?: string
  branchId?: string
  customerId?: string
  audience: 'admin' | 'manager' | 'customer' | 'all'
  href?: string
  message?: string
}

export interface AuditLogRecord {
  id: string
  actor: string
  action: string
  ip: string
  time: string
  severity: string
  bankId?: string
}

export interface Beneficiary {
  id: string
  customerId: string
  name: string
  accountMasked: string
  bankName: string
  ifsc: string
}

export interface KpiCardData {
  id: string
  label: string
  value: string
  growth: string
  iconBg: string
  iconColor: string
  sparkColor: string
  sparkData: number[]
}

export interface ActivityItem {
  id: string
  title: string
  time: string
  color: string
}

export interface HealthItem {
  id: string
  label: string
  status: string
  icon: string
}

export interface BranchZone {
  name: string
  value: number
  color: string
}

export interface PerformancePoint {
  month: string
  transactions: number
  deposits: number
  withdrawals: number
}

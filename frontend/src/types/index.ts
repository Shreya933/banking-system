export type UserRole = 'admin' | 'manager' | 'customer'
export type EntityStatus = 'Active' | 'Inactive' | 'Pending' | 'Suspended'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarInitials: string
  avatarUrl?: string
  bankId?: string
  branchId?: string
  customerId?: string
  /** Resolved from the bank selected at registration / provisioning */
  bankName?: string
  bankCode?: string
  branchName?: string
  branchCode?: string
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
  /** Linked Branch Manager platform user id — one manager per branch. */
  managerUserId?: string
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
  /** True once the loan is approved and the EMI calendar has started. */
  scheduleActive?: boolean
  nextEmiDue?: string | null
  emisPaid?: number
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
  /** Customer-configured daily spend cap (≤ limit). */
  dailyLimit?: number
  internationalEnabled?: boolean
  pinSet?: boolean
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
  /** Set when transfer awaits branch approval (high-value). */
  customerId?: string
  fromAccountId?: string
  toAccountId?: string
  beneficiaryId?: string
  branchId?: string
  requiresApproval?: boolean
  remarks?: string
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

export interface ComplaintMessage {
  id: string
  at: string
  author: string
  role: 'customer' | 'bank'
  body: string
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
  description?: string
  linkedTransactionId?: string
  messages?: ComplaintMessage[]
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
  /** ISO date when beneficiary was added. */
  addedOn?: string
  /** Cooling period before first transfer is allowed. */
  status?: 'Cooling' | 'Active'
}

export interface CustomerProfileRecord {
  customerId: string
  mobile: string
  address: string
  dob: string
  hideBalances: boolean
  alertSms: boolean
  alertEmail: boolean
  alertPush: boolean
}

export interface TransferOtpChallenge {
  challengeId: string
  /** Demo-only plaintext OTP shown in UI for this prototype. */
  demoOtp: string
  expiresAt: number
  summary: string
  amount: number
}

export interface CounterSlip {
  id: string
  type: 'Deposit' | 'Withdrawal'
  amount: number
  accountId: string
  accountMasked: string
  accountType?: string
  customerId: string
  customerName: string
  bankId: string
  bankName?: string
  branchId: string
  branchName?: string
  branchCode?: string
  /** Account balance after this counter posting. */
  balanceAfter?: number
  txnId: string
  tellerName: string
  createdAt: string
  remarks?: string
}

export interface DayCashSession {
  id: string
  bankId: string
  branchId: string
  date: string
  openingCash: number
  counterDeposits: number
  counterWithdrawals: number
  closingCash?: number
  status: 'Open' | 'Closed'
  openedBy: string
  closedBy?: string
  closedAt?: string
  notes?: string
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

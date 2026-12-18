import { apiRequest } from '@/services/apiClient'

export interface ApiAccount {
  id: string
  accountNumber: string
  maskedNumber: string
  customerId: string
  bankId: string
  branchId: string
  bankName?: string
  bankCode?: string
  type: string
  currency: string
  balance: number
  status: string
  openedOn?: string
}

export interface ApiTransfer {
  id: string
  fromAccountId: string
  toAccountId: string
  amount: number
  status: string
  requiresApproval: boolean
  remarks: string
  createdAt?: string
  completedAt?: string
}

export interface ApiTransaction {
  id: string
  accountId: string
  type: string
  amount: number
  balanceAfter: number
  description: string
  status: string
  createdAt?: string
}

export interface ApiTransferDestination {
  accountNumber: string
  type: string
  customerName: string
  bankName: string
  bankCode: string
}

export function fetchMyAccounts() {
  return apiRequest<ApiAccount[]>('/api/accounts')
}

export function fetchTransferDirectory() {
  return apiRequest<ApiTransferDestination[]>('/api/accounts/directory')
}

export function fetchAccountTransactions(accountId: string) {
  return apiRequest<ApiTransaction[]>(`/api/accounts/${accountId}/transactions`)
}

export function fetchMyTransfers() {
  return apiRequest<ApiTransfer[]>('/api/transfers')
}

export function initiateTransfer(input: {
  fromAccountId: string
  toAccountNumber: string
  amountRupees: number
  remarks?: string
  idempotencyKey: string
}) {
  return apiRequest<{ transfer: ApiTransfer; otpDemo?: string }>('/api/transfers/initiate', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function confirmTransferOtp(input: { transferId: string; otp: string }) {
  return apiRequest<ApiTransfer>('/api/transfers/confirm-otp', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function decideTransfer(transferId: string, decision: 'Approve' | 'Reject' | 'Hold') {
  return apiRequest<ApiTransfer>(`/api/transfers/${transferId}/decide`, {
    method: 'POST',
    body: JSON.stringify({ decision }),
  })
}

export type ManagerApprovalKind = 'kyc' | 'card' | 'loan' | 'transfer' | 'complaint'

export interface ApiManagerApprovalItem {
  id: string
  kind: ManagerApprovalKind
  title: string
  customer: string
  customerId?: string
  amount?: number
  status: string
  submittedOn: string
  detail: string
  priority: 'High' | 'Medium' | 'Low'
}

export interface ApiManagerQueue {
  items: ApiManagerApprovalItem[]
  counts: Record<ManagerApprovalKind | 'total', number>
  settings: {
    loanApprovalLimit: number
    highValueTransferThreshold: number
  }
}

export interface ApiBranchCustomer {
  id: string
  name: string
  email: string
  phone: string
  kycStatus: string
  status: string
}

export interface ApiLoan {
  id: string
  customerId: string
  bankId: string
  branchId: string
  applicant: string
  category: string
  amount: number
  interestRate: number
  status: string
  outstanding: number
  emi: number
  estimatedEmi?: number
  scheduleActive?: boolean
  nextEmiDue?: string | null
  emisPaid?: number
  notes: string
  appliedOn: string
  decidedAt?: string
}

export interface ApiEmiPayment {
  amount: number
  accountId: string
  maskedNumber: string
  balanceAfter: number
  transactionId: string
  nextEmiDue: string | null
  outstanding: number
}

export function fetchManagerApprovalQueue() {
  return apiRequest<ApiManagerQueue>('/api/approvals/queue')
}

export function fetchBranchCustomers() {
  return apiRequest<ApiBranchCustomer[]>('/api/approvals/customers')
}

export function decideKycRequest(
  kycId: string,
  decision: 'Approved' | 'Rejected' | 'Under Review' | 'Resubmission Required',
  notes?: string,
) {
  return apiRequest<{ kyc: { id: string; status: string }; account: unknown }>(
    `/api/kyc/${kycId}/decide`,
    {
      method: 'POST',
      body: JSON.stringify({ decision, notes, openAccountOnApprove: true }),
    },
  )
}

export function fetchMyLoans() {
  return apiRequest<ApiLoan[]>('/api/loans')
}

export function applyLoanRequest(input: { category: string; amountRupees: number }) {
  return apiRequest<ApiLoan>('/api/loans/apply', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function decideLoanRequest(
  loanId: string,
  decision: 'Approved' | 'Rejected' | 'Escalated' | 'Under Review',
  notes?: string,
) {
  return apiRequest<ApiLoan>(`/api/loans/${loanId}/decide`, {
    method: 'POST',
    body: JSON.stringify({ decision, notes }),
  })
}

export function payLoanEmiRequest(loanId: string, fromAccountId: string) {
  return apiRequest<{ loan: ApiLoan; payment: ApiEmiPayment }>(`/api/loans/${loanId}/pay-emi`, {
    method: 'POST',
    body: JSON.stringify({ fromAccountId }),
  })
}

export interface ApiManagerDashboard {
  role: 'manager'
  bankName: string
  bankCode: string
  branchName: string
  branchCode: string
  metrics: {
    activeCustomers: number
    totalBalance: number
    transactionCount: number
    activeLoans: number
    pendingApprovals: number
    pendingKyc: number
    pendingLoans: number
    pendingTransfers: number
    depositsToday: number
    withdrawalsToday: number
    activeAccounts: number
  }
  recentActivity: Array<{
    id: string
    date: string
    type: string
    description: string
    account: string
    amount: number
    status: string
  }>
  recentAudit: Array<{ id: string; action: string; time: string; severity: string }>
}

export interface ApiCustomerDashboard {
  role: 'customer'
  bankName: string
  bankCode: string
  branchName: string
  branchCode: string
  kycStatus: string
  metrics: {
    totalBalance: number
    activeAccounts: number
    pendingLoans: number
    activeLoans: number
    pendingTransfers: number
    loanBook: number
  }
  pendingLoans: Array<{ id: string; category: string; amount: number; status: string }>
  pendingTransfers: Array<{ id: string; amount: number; status: string; remarks: string }>
  recentTransactions: Array<{
    id: string
    date: string
    type: string
    description: string
    account: string
    amount: number
    status: string
  }>
}

export function fetchDashboard() {
  return apiRequest<ApiManagerDashboard | ApiCustomerDashboard>('/api/dashboard')
}

export function fetchBanks() {
  return apiRequest<Array<{ id: string; name: string; code: string }>>('/api/auth/banks', {
    auth: false,
  })
}

export function fetchBranches(bankId: string) {
  return apiRequest<Array<{ id: string; name: string; code: string; city: string }>>(
    `/api/auth/banks/${bankId}/branches`,
    { auth: false },
  )
}

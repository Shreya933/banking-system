import type {
  AccountRecord,
  AuditLogRecord,
  Bank,
  Beneficiary,
  Branch,
  CardRecord,
  ComplaintRecord,
  CounterSlip,
  CustomerProfileRecord,
  DayCashSession,
  Employee,
  FundTransferRecord,
  KycRecord,
  LoanRecord,
  NotificationRecord,
  PlatformUser,
  TransactionRecord,
} from '@/types'
import {
  accounts as seedAccounts,
  auditLogs as seedAuditLogs,
  banks as seedBanks,
  beneficiaries as seedBeneficiaries,
  branches as seedBranches,
  cards as seedCards,
  complaints as seedComplaints,
  employees as seedEmployees,
  fundTransfers as seedFundTransfers,
  kycRequests as seedKyc,
  loans as seedLoans,
  notifications as seedNotifications,
  platformUsers as seedUsers,
  transactions as seedTransactions,
} from '@/services/mockDataService'

export interface PlatformSettings {
  platformName: string
  supportEmail: string
  sessionTimeoutMinutes: number
  maxTransferLimit: number
  dailyTransferLimit: number
  loanApprovalLimit: number
  /** Transfers at or above this amount require manager approval before ledger posting. */
  highValueTransferThreshold: number
  requireMfaForAdmin: boolean
  allowPublicRegistration: boolean
  maintenanceMode: boolean
  notifyOnKyc: boolean
  notifyOnTransfers: boolean
  notifyOnComplaints: boolean
}

export interface PlatformState {
  banks: Bank[]
  branches: Branch[]
  users: PlatformUser[]
  employees: Employee[]
  accounts: AccountRecord[]
  transactions: TransactionRecord[]
  loans: LoanRecord[]
  cards: CardRecord[]
  fundTransfers: FundTransferRecord[]
  kycRequests: KycRecord[]
  notifications: NotificationRecord[]
  auditLogs: AuditLogRecord[]
  complaints: ComplaintRecord[]
  beneficiaries: Beneficiary[]
  customerProfiles: CustomerProfileRecord[]
  counterSlips: CounterSlip[]
  dayCashSessions: DayCashSession[]
  settings: PlatformSettings
  revisedAt: string
}

const STORAGE_KEY = 'cbms_platform_store_v3'

export const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: 'Centralized Banking Management System',
  supportEmail: 'support@cbms.demo',
  sessionTimeoutMinutes: 30,
  maxTransferLimit: 200000,
  dailyTransferLimit: 500000,
  loanApprovalLimit: 2500000,
  highValueTransferThreshold: 50000,
  requireMfaForAdmin: false,
  allowPublicRegistration: true,
  maintenanceMode: false,
  notifyOnKyc: true,
  notifyOnTransfers: true,
  notifyOnComplaints: true,
}

function cloneSeed(): PlatformState {
  return {
    banks: structuredClone(seedBanks),
    branches: structuredClone(seedBranches),
    users: structuredClone(seedUsers),
    employees: structuredClone(seedEmployees),
    accounts: structuredClone(seedAccounts),
    transactions: structuredClone(seedTransactions),
    loans: structuredClone(seedLoans),
    cards: structuredClone(seedCards),
    fundTransfers: structuredClone(seedFundTransfers),
    kycRequests: structuredClone(seedKyc),
    notifications: structuredClone(seedNotifications),
    auditLogs: structuredClone(seedAuditLogs),
    complaints: structuredClone(seedComplaints),
    beneficiaries: structuredClone(seedBeneficiaries),
    customerProfiles: [
      {
        customerId: 'CUS-RAHUL',
        mobile: '9876543210',
        address: 'Pune Camp, Maharashtra',
        dob: '1994-05-12',
        hideBalances: false,
        alertSms: true,
        alertEmail: true,
        alertPush: true,
      },
    ],
    counterSlips: [],
    dayCashSessions: [],
    settings: { ...DEFAULT_SETTINGS },
    revisedAt: new Date().toISOString(),
  }
}

let state: PlatformState = loadState()
const listeners = new Set<() => void>()

function loadState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSeed()
    const parsed = JSON.parse(raw) as Partial<PlatformState>
    const base = cloneSeed()
    return {
      ...base,
      ...parsed,
      customerProfiles: parsed.customerProfiles ?? base.customerProfiles,
      counterSlips: parsed.counterSlips ?? base.counterSlips,
      dayCashSessions: parsed.dayCashSessions ?? base.dayCashSessions,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      revisedAt: parsed.revisedAt ?? new Date().toISOString(),
    }
  } catch {
    return cloneSeed()
  }
}

function persist() {
  state = { ...state, revisedAt: new Date().toISOString() }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  listeners.forEach((listener) => listener())
}

export function getPlatformState(): PlatformState {
  return state
}

export function subscribePlatform(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function replacePlatformState(next: PlatformState) {
  state = next
  persist()
}

export function updatePlatformState(mutator: (draft: PlatformState) => void) {
  const draft = structuredClone(state)
  mutator(draft)
  state = draft
  persist()
}

export function resetPlatformState() {
  state = cloneSeed()
  persist()
}

export function nextId(prefix: string, existing: string[]): string {
  const stamp = Date.now().toString().slice(-6)
  let candidate = `${prefix}${stamp}`
  let n = 0
  while (existing.includes(candidate)) {
    n += 1
    candidate = `${prefix}${stamp}${n}`
  }
  return candidate
}

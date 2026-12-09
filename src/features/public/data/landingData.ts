export type AccountCode = 'HTB' | 'SNB' | 'ACB' | 'PCB'

export interface AccountInfo {
  code: AccountCode
  name: string
  bankName: string
  accountLabel: string
  accountValue: string
  initialBalance: number
}

export const ACCOUNTS: Record<AccountCode, AccountInfo> = {
  HTB: {
    code: 'HTB',
    name: 'Savings',
    bankName: 'Horizon Trust Bank',
    accountLabel: 'A/C',
    accountValue: '•••• 4821',
    initialBalance: 248650,
  },
  SNB: {
    code: 'SNB',
    name: 'Current',
    bankName: 'Summit National Bank',
    accountLabel: 'A/C',
    accountValue: '•••• 9102',
    initialBalance: 186420.5,
  },
  ACB: {
    code: 'ACB',
    name: 'Business',
    bankName: 'Aether Cooperative Bank',
    accountLabel: 'A/C',
    accountValue: '•••• 6314',
    initialBalance: 482500,
  },
  PCB: {
    code: 'PCB',
    name: 'Salary',
    bankName: 'Pearl Coastal Bank',
    accountLabel: 'A/C',
    accountValue: '•••• 7740',
    initialBalance: 92480.75,
  },
}

export type FeatureFilter = 'all' | 'banking' | 'payments' | 'business'

export interface CapabilityTag {
  id: string
  label: string
  category: FeatureFilter
  highlightFeatureId: string
  summary: string
}

export const HERO_CAPABILITIES: CapabilityTag[] = [
  {
    id: 'multi-bank',
    label: 'Multi-Bank Ops',
    category: 'banking',
    highlightFeatureId: 'accounts',
    summary: 'Operate across participating banks from one secure CBMS workspace.',
  },
  {
    id: 'transfers',
    label: 'Transfers',
    category: 'payments',
    highlightFeatureId: 'payments',
    summary: 'Send UPI, IMPS, NEFT and RTGS transfers with live settlement status.',
  },
  {
    id: 'cards',
    label: 'Cards',
    category: 'payments',
    highlightFeatureId: 'tap-pay',
    summary: 'Manage CBMS debit cards, limits and freeze controls instantly.',
  },
  {
    id: 'kyc',
    label: 'KYC',
    category: 'banking',
    highlightFeatureId: 'controls',
    summary: 'Complete guided KYC verification with role-aware admin review.',
  },
  {
    id: 'branch',
    label: 'Branch Control',
    category: 'business',
    highlightFeatureId: 'accounts',
    summary: 'Branch managers oversee local queues, approvals and service requests.',
  },
  {
    id: 'business',
    label: 'Business Banking',
    category: 'business',
    highlightFeatureId: 'controls',
    summary: 'Working capital, merchant collections and multi-user business accounts.',
  },
]

export interface TransactionDemo {
  branch: string
  merchant: string
  amount: string
  channel: string
  status: string
  cardLast4: string
}

export const TX_DEMOS: TransactionDemo[] = [
  {
    branch: 'Pune Camp',
    merchant: 'NEFT Treasury Clearing',
    amount: '₹48,900',
    channel: 'NEFT',
    status: 'Settled',
    cardLast4: '4829',
  },
  {
    branch: 'Andheri East',
    merchant: 'UPI Merchant Settlement',
    amount: '₹12,400',
    channel: 'UPI',
    status: 'Verified',
    cardLast4: '3910',
  },
  {
    branch: 'MG Road',
    merchant: 'IMPS Inter-Branch Transfer',
    amount: '₹6,750',
    channel: 'IMPS',
    status: 'Settled',
    cardLast4: '4829',
  },
  {
    branch: 'Salt Lake',
    merchant: 'Salary Credit Batch',
    amount: '₹2,18,000',
    channel: 'NEFT',
    status: 'Settled',
    cardLast4: '7740',
  },
]

export interface AccessTier {
  id: 'customer' | 'manager' | 'admin'
  name: string
  tagline: string
  ctaLabel: string
  href: string
  featured?: boolean
  highlights: string[]
}

export const ACCESS_TIERS: AccessTier[] = [
  {
    id: 'customer',
    name: 'Customer',
    tagline: 'For everyday banking across savings, cards, transfers and statements.',
    ctaLabel: 'Get Started',
    href: '/register',
    highlights: [
      'Open a customer account with a participating bank',
      'UPI, IMPS, NEFT transfers and card controls',
      'Digital statements and branch service requests',
      'Guided KYC onboarding in minutes',
    ],
  },
  {
    id: 'manager',
    name: 'Branch Manager',
    tagline: 'For regional hubs managing customers, queues and branch operations.',
    ctaLabel: 'Get Started',
    href: '/register/manager',
    featured: true,
    highlights: [
      'Assigned branch oversight and customer service',
      'Approvals, notifications and operations queue',
      'Linked to a participating bank and branch',
      'Secure manager workspace with role controls',
    ],
  },
  {
    id: 'admin',
    name: 'Administrator',
    tagline: 'For platform teams managing banks, users, KYC and system settings.',
    ctaLabel: 'Get Started',
    href: '/register/admin',
    highlights: [
      'Multi-bank controls and user management',
      'KYC verification and audit visibility',
      'Reports, notifications and configuration',
      'Encrypted admin sessions with role separation',
    ],
  },
]

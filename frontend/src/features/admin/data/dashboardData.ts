import type {
  ActivityItem,
  BranchZone,
  HealthItem,
  KpiCardData,
  PerformancePoint,
} from '@/types'

export const kpiCards: KpiCardData[] = [
  {
    id: 'customers',
    label: 'Total Customers',
    value: '48,750',
    growth: '12%',
    iconBg: '#D9E8CE',
    iconColor: '#0F6866',
    sparkColor: '#0F6866',
    sparkData: [18, 22, 20, 28, 26, 34, 32, 40],
  },
  {
    id: 'branches',
    label: 'Total Branches',
    value: '25',
    growth: '2%',
    iconBg: '#EAF1EE',
    iconColor: '#004F0D',
    sparkColor: '#0F6866',
    sparkData: [12, 14, 13, 16, 15, 18, 17, 20],
  },
  {
    id: 'transactions',
    label: 'Total Transactions',
    value: '1,24,680',
    growth: '18%',
    iconBg: '#F3F6F4',
    iconColor: '#0F6866',
    sparkColor: '#75D013',
    sparkData: [20, 24, 22, 30, 28, 36, 34, 42],
  },
  {
    id: 'balance',
    label: 'Total Bank Balance',
    value: '₹ 850.75 Cr',
    growth: '10%',
    iconBg: '#D9E8CE',
    iconColor: '#0F6866',
    sparkColor: '#B6F022',
    sparkData: [16, 20, 18, 24, 22, 28, 26, 32],
  },
]

export const performanceData: PerformancePoint[] = [
  { month: 'Jul', transactions: 42000, deposits: 38000, withdrawals: 22000 },
  { month: 'Aug', transactions: 51000, deposits: 45000, withdrawals: 28000 },
  { month: 'Sep', transactions: 48000, deposits: 52000, withdrawals: 31000 },
  { month: 'Oct', transactions: 62000, deposits: 58000, withdrawals: 36000 },
  { month: 'Nov', transactions: 71000, deposits: 64000, withdrawals: 42000 },
  { month: 'Dec', transactions: 86000, deposits: 78000, withdrawals: 51000 },
]

export const branchZones: BranchZone[] = [
  { name: 'West Zone', value: 75, color: '#0F6866' },
  { name: 'South Zone', value: 25, color: '#004F0D' },
]

export const recentActivities: ActivityItem[] = [
  {
    id: '1',
    title: 'New branch added: Pune Branch',
    time: '2 mins ago',
    color: '#0D4A42',
  },
  {
    id: '2',
    title: 'User registered: Rahul Sharma',
    time: '5 mins ago',
    color: '#003731',
  },
  {
    id: '3',
    title: 'Loan approved: #LN2026001',
    time: '10 mins ago',
    color: '#4E625E',
  },
  {
    id: '4',
    title: 'Transaction flagged for review',
    time: '15 mins ago',
    color: '#9FBDB9',
  },
  {
    id: '5',
    title: 'New complaint received: #CP1234',
    time: '18 mins ago',
    color: '#BA1A1A',
  },
]

export const systemHealth: HealthItem[] = [
  { id: 'db', label: 'Database', status: 'Healthy', icon: 'database' },
  { id: 'pg', label: 'Payment Gateway', status: 'Healthy', icon: 'gateway' },
  { id: 'ns', label: 'Notification Service', status: 'Healthy', icon: 'bell' },
  { id: 'bk', label: 'Backup Status', status: 'Completed', icon: 'backup' },
]

export const quickActions = [
  { id: 'add-user', label: 'Add User', path: '/admin/users', icon: 'user' },
  { id: 'add-branch', label: 'Add Branch', path: '/admin/branches', icon: 'branch' },
  { id: 'reports', label: 'View Reports', path: '/admin/reports', icon: 'reports' },
  { id: 'loans', label: 'Manage Loans', path: '/admin/loans', icon: 'loans' },
  { id: 'transactions', label: 'View Transactions', path: '/admin/transactions', icon: 'tx' },
  { id: 'settings', label: 'System Settings', path: '/admin/settings', icon: 'settings' },
] as const

/** Monthly transaction volume for Bankio-style bar chart (lakhs). */
export const monthlyVolumeByYear: Record<
  string,
  Array<{ month: string; amount: number; heightClass: string }>
> = {
  '2024': [
    { month: 'Jan', amount: 42, heightClass: 'h-[45%]' },
    { month: 'Feb', amount: 38, heightClass: 'h-[40%]' },
    { month: 'Mar', amount: 51, heightClass: 'h-[55%]' },
    { month: 'Apr', amount: 47, heightClass: 'h-[50%]' },
    { month: 'May', amount: 62, heightClass: 'h-[70%]' },
    { month: 'Jun', amount: 58, heightClass: 'h-[65%]' },
    { month: 'Jul', amount: 71, heightClass: 'h-[80%]' },
  ],
  '2025': [
    { month: 'Jan', amount: 55, heightClass: 'h-[55%]' },
    { month: 'Feb', amount: 49, heightClass: 'h-[48%]' },
    { month: 'Mar', amount: 63, heightClass: 'h-[65%]' },
    { month: 'Apr', amount: 68, heightClass: 'h-[72%]' },
    { month: 'May', amount: 74, heightClass: 'h-[80%]' },
    { month: 'Jun', amount: 70, heightClass: 'h-[75%]' },
    { month: 'Jul', amount: 82, heightClass: 'h-[90%]' },
  ],
  '2026': [
    { month: 'Jun', amount: 64, heightClass: 'h-[60%]' },
    { month: 'Jul', amount: 72, heightClass: 'h-[70%]' },
    { month: 'Aug', amount: 78, heightClass: 'h-[78%]' },
    { month: 'Sep', amount: 75, heightClass: 'h-[74%]' },
    { month: 'Oct', amount: 86, heightClass: 'h-[88%]' },
    { month: 'Nov', amount: 91, heightClass: 'h-[94%]' },
    { month: 'Dec', amount: 98, heightClass: 'h-full' },
  ],
}

export const partnerBanksSummary = [
  { code: 'HTB', name: 'Horizon Trust', customers: '2', colorClass: 'bg-deep-teal' },
  { code: 'ACB', name: 'Aether Coop', customers: '1', colorClass: 'bg-[#1A857F]' },
  { code: 'MNB', name: 'Meridian National', customers: '0', colorClass: 'bg-forest-green' },
]

export const dashboardQuickLinks = [
  { id: 'users', label: 'Users', path: '/admin/users', hint: 'Manage' },
  { id: 'branches', label: 'Branches', path: '/admin/branches', hint: 'Network' },
  { id: 'kyc', label: 'KYC', path: '/admin/kyc', hint: 'Verify' },
  { id: 'more', label: 'More', path: '/admin/settings', hint: 'Config' },
] as const

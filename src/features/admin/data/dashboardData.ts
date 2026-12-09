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
    iconBg: '#E8F1FF',
    iconColor: '#1677F2',
    sparkColor: '#1677F2',
    sparkData: [18, 22, 20, 28, 26, 34, 32, 40],
  },
  {
    id: 'branches',
    label: 'Total Branches',
    value: '25',
    growth: '2%',
    iconBg: '#E8F8EF',
    iconColor: '#16A36A',
    sparkColor: '#16A36A',
    sparkData: [12, 14, 13, 16, 15, 18, 17, 20],
  },
  {
    id: 'transactions',
    label: 'Total Transactions',
    value: '1,24,680',
    growth: '18%',
    iconBg: '#F1E8FF',
    iconColor: '#7C3AED',
    sparkColor: '#7C3AED',
    sparkData: [20, 24, 22, 30, 28, 36, 34, 42],
  },
  {
    id: 'balance',
    label: 'Total Bank Balance',
    value: '₹ 850.75 Cr',
    growth: '10%',
    iconBg: '#FFF0E6',
    iconColor: '#F97316',
    sparkColor: '#F97316',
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
  { name: 'North Zone', value: 30, color: '#1677F2' },
  { name: 'West Zone', value: 28, color: '#16A36A' },
  { name: 'East Zone', value: 24, color: '#7C3AED' },
  { name: 'South Zone', value: 18, color: '#F97316' },
]

export const recentActivities: ActivityItem[] = [
  {
    id: '1',
    title: 'New branch added: Pune Branch',
    time: '2 mins ago',
    color: '#1677F2',
  },
  {
    id: '2',
    title: 'User registered: Rahul Sharma',
    time: '5 mins ago',
    color: '#16A36A',
  },
  {
    id: '3',
    title: 'Loan approved: #LN2026001',
    time: '10 mins ago',
    color: '#F97316',
  },
  {
    id: '4',
    title: 'Transaction flagged for review',
    time: '15 mins ago',
    color: '#EAB308',
  },
  {
    id: '5',
    title: 'New complaint received: #CP1234',
    time: '18 mins ago',
    color: '#EF4444',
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

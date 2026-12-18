export const branchVolumeByYear: Record<string, { month: string; amount: number; heightClass: string }[]> = {
  '2026': [
    { month: 'Jun', amount: 18, heightClass: 'h-8' },
    { month: 'Jul', amount: 22, heightClass: 'h-11' },
    { month: 'Aug', amount: 25, heightClass: 'h-14' },
    { month: 'Sep', amount: 23, heightClass: 'h-12' },
    { month: 'Oct', amount: 28, heightClass: 'h-16' },
    { month: 'Nov', amount: 31, heightClass: 'h-[4.5rem]' },
    { month: 'Dec', amount: 36, heightClass: 'h-20' },
  ],
  '2025': [
    { month: 'Jun', amount: 14, heightClass: 'h-6' },
    { month: 'Jul', amount: 16, heightClass: 'h-8' },
    { month: 'Aug', amount: 19, heightClass: 'h-10' },
    { month: 'Sep', amount: 18, heightClass: 'h-9' },
    { month: 'Oct', amount: 21, heightClass: 'h-11' },
    { month: 'Nov', amount: 24, heightClass: 'h-13' },
    { month: 'Dec', amount: 27, heightClass: 'h-16' },
  ],
  '2024': [
    { month: 'Jun', amount: 11, heightClass: 'h-5' },
    { month: 'Jul', amount: 13, heightClass: 'h-6' },
    { month: 'Aug', amount: 15, heightClass: 'h-8' },
    { month: 'Sep', amount: 14, heightClass: 'h-7' },
    { month: 'Oct', amount: 17, heightClass: 'h-9' },
    { month: 'Nov', amount: 19, heightClass: 'h-10' },
    { month: 'Dec', amount: 21, heightClass: 'h-11' },
  ],
}

export const customerSegments = [
  { name: 'Individual', value: 52, color: '#0F6866' },
  { name: 'Business', value: 32, color: '#75D013' },
  { name: 'Corporate', value: 16, color: '#9FBDB9' },
]

export const staffCounters = [
  { name: 'Counters open', value: '6 / 6' },
  { name: 'Pending KYC', value: '4' },
  { name: 'Open tickets', value: '7' },
  { name: 'Loan reviews', value: '3' },
]

export const branchActivity = [
  {
    id: 'BA-01',
    date: '2026-12-10',
    type: 'Deposit',
    description: 'Cash deposit — Counter 2',
    account: 'XXXXXX7842',
    amount: 150000,
  },
  {
    id: 'BA-02',
    date: '2026-12-10',
    type: 'KYC',
    description: 'KYC submitted — Aadhaar verify',
    account: 'CUS-214',
    amount: 0,
  },
  {
    id: 'BA-03',
    date: '2026-12-09',
    type: 'Loan',
    description: 'Home loan docs received',
    account: 'LN2026002',
    amount: 0,
  },
  {
    id: 'BA-04',
    date: '2026-12-09',
    type: 'Withdrawal',
    description: 'Counter withdrawal',
    account: 'XXXXXX3310',
    amount: -42000,
  },
  {
    id: 'BA-05',
    date: '2026-12-08',
    type: 'Transfer',
    description: 'In-branch fund transfer',
    account: 'XXXXXX9021',
    amount: 8500,
  },
]

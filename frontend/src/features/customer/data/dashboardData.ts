export const spendVolumeByYear: Record<
  string,
  { month: string; amount: number; heightClass: string }[]
> = {
  '2026': [
    { month: 'Jun', amount: 28, heightClass: 'h-8' },
    { month: 'Jul', amount: 34, heightClass: 'h-11' },
    { month: 'Aug', amount: 31, heightClass: 'h-10' },
    { month: 'Sep', amount: 38, heightClass: 'h-14' },
    { month: 'Oct', amount: 42, heightClass: 'h-16' },
    { month: 'Nov', amount: 47, heightClass: 'h-[4.5rem]' },
    { month: 'Dec', amount: 52, heightClass: 'h-20' },
  ],
  '2025': [
    { month: 'Jun', amount: 22, heightClass: 'h-6' },
    { month: 'Jul', amount: 25, heightClass: 'h-8' },
    { month: 'Aug', amount: 24, heightClass: 'h-7' },
    { month: 'Sep', amount: 29, heightClass: 'h-10' },
    { month: 'Oct', amount: 33, heightClass: 'h-12' },
    { month: 'Nov', amount: 36, heightClass: 'h-14' },
    { month: 'Dec', amount: 40, heightClass: 'h-16' },
  ],
  '2024': [
    { month: 'Jun', amount: 16, heightClass: 'h-5' },
    { month: 'Jul', amount: 18, heightClass: 'h-6' },
    { month: 'Aug', amount: 17, heightClass: 'h-5' },
    { month: 'Sep', amount: 21, heightClass: 'h-8' },
    { month: 'Oct', amount: 24, heightClass: 'h-9' },
    { month: 'Nov', amount: 27, heightClass: 'h-11' },
    { month: 'Dec', amount: 30, heightClass: 'h-12' },
  ],
}

export const spendCategories = [
  { name: 'Shopping', value: 38, color: '#0F6866' },
  { name: 'Bills & UPI', value: 34, color: '#75D013' },
  { name: 'Transfers', value: 18, color: '#9FBDB9' },
  { name: 'Other', value: 10, color: '#004F0D' },
]

export const accountHighlights = [
  { label: 'Savings', value: '₹ 98,250' },
  { label: 'Current', value: '₹ 27,500' },
  { label: 'Reward pts', value: '12' },
  { label: 'Loan EMI', value: '₹ 8,400' },
]

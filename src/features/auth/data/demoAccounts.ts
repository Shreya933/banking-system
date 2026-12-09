import type { DemoAccount } from '@/types'

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'admin@novabank.com',
    password: 'Admin@123',
    user: {
      id: 'u-admin-1',
      name: 'System Administrator',
      email: 'admin@novabank.com',
      role: 'admin',
      avatarInitials: 'SA',
    },
  },
  {
    email: 'manager@novabank.com',
    password: 'Manager@123',
    user: {
      id: 'u-manager-1',
      name: 'Priya Nair',
      email: 'manager@novabank.com',
      role: 'manager',
      avatarInitials: 'BM',
      bankId: 'BNK001',
      branchId: 'BR-HT-001',
    },
  },
  {
    email: 'customer@novabank.com',
    password: 'Customer@123',
    user: {
      id: 'u-customer-1',
      name: 'Rahul Sharma',
      email: 'customer@novabank.com',
      role: 'customer',
      avatarInitials: 'CU',
      bankId: 'BNK001',
      branchId: 'BR-HT-001',
      customerId: 'CUS001',
    },
  },
]

export const ROLE_HOME: Record<DemoAccount['user']['role'], string> = {
  admin: '/admin/dashboard',
  manager: '/manager/dashboard',
  customer: '/customer/dashboard',
}

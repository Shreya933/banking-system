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
      avatarUrl: '/avatars/system-admin.jpg',
    },
  },
  {
    email: 'manager.horizon@novabank.com',
    password: 'HorizonTrust@123',
    user: {
      id: 'u-manager-1',
      name: 'Priya Nair',
      email: 'manager.horizon@novabank.com',
      role: 'manager',
      avatarInitials: 'PN',
      avatarUrl: '/avatars/priya-nair.jpg',
      bankId: 'BNK001',
      branchId: 'BR-HT-001',
      bankName: 'Horizon Trust Bank',
      branchName: 'Pune Camp',
    },
  },
  {
    email: 'manager.aether@novabank.com',
    password: 'AetherCoop@123',
    user: {
      id: 'u-manager-2',
      name: 'Imran Khan',
      email: 'manager.aether@novabank.com',
      role: 'manager',
      avatarInitials: 'IK',
      bankId: 'BNK003',
      branchId: 'BR-AC-001',
      bankName: 'Aether Cooperative Bank',
      branchName: 'Bengaluru MG Road',
    },
  },
  {
    email: 'rahul.sharma@novabank.com',
    password: 'Rahul@123',
    user: {
      id: 'u-customer-1',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@novabank.com',
      role: 'customer',
      avatarInitials: 'RS',
      avatarUrl: '/avatars/rahul-sharma.jpg',
      bankId: 'BNK001',
      branchId: 'BR-HT-001',
      customerId: 'CUS-RAHUL',
      bankName: 'Horizon Trust Bank',
      branchName: 'Pune Camp',
    },
  },
  {
    email: 'anita.desai@novabank.com',
    password: 'Anita@123',
    user: {
      id: 'u-customer-2',
      name: 'Anita Desai',
      email: 'anita.desai@novabank.com',
      role: 'customer',
      avatarInitials: 'AD',
      bankId: 'BNK003',
      branchId: 'BR-AC-001',
      customerId: 'CUS-ANITA',
      bankName: 'Aether Cooperative Bank',
      branchName: 'Bengaluru MG Road',
    },
  },
]

export const ROLE_HOME: Record<DemoAccount['user']['role'], string> = {
  admin: '/admin/dashboard',
  manager: '/manager/dashboard',
  customer: '/customer/dashboard',
}

/** Per-participating-bank visual identity for customer/manager workspaces. */

export interface BankBrand {
  bankId: string
  shortName: string
  primary: string
  primarySoft: string
  accent: string
  surface: string
  surfaceLow: string
  onPrimary: string
  tagline: string
}

const DEFAULT_BRAND: Omit<BankBrand, 'bankId' | 'shortName'> = {
  primary: '#0F6866',
  primarySoft: '#D9E8CE',
  accent: '#B6F022',
  surface: '#F3F6F4',
  surfaceLow: '#EAF1EE',
  onPrimary: '#FFFFFF',
  tagline: 'Personal Banking',
}

export const BANK_BRANDS: Record<string, BankBrand> = {
  BNK001: {
    bankId: 'BNK001',
    shortName: 'Horizon Trust',
    primary: '#0F6866',
    primarySoft: '#D9E8CE',
    accent: '#B6F022',
    surface: '#F3F6F4',
    surfaceLow: '#EAF1EE',
    onPrimary: '#FFFFFF',
    tagline: 'Trusted banking for every branch',
  },
  BNK002: {
    bankId: 'BNK002',
    shortName: 'Meridian National',
    primary: '#1B4F8A',
    primarySoft: '#D6E4F5',
    accent: '#F0B429',
    surface: '#F4F7FC',
    surfaceLow: '#E8EEF7',
    onPrimary: '#FFFFFF',
    tagline: 'National reach. Local service.',
  },
  BNK003: {
    bankId: 'BNK003',
    shortName: 'Aether Cooperative',
    primary: '#5B3A29',
    primarySoft: '#F0E3D8',
    accent: '#C4A484',
    surface: '#F7F3EF',
    surfaceLow: '#EFE7DF',
    onPrimary: '#FFFFFF',
    tagline: 'Cooperative banking, member first',
  },
}

export function getBankBrand(bankId?: string, bankName?: string): BankBrand {
  if (bankId && BANK_BRANDS[bankId]) return BANK_BRANDS[bankId]
  return {
    bankId: bankId ?? 'UNKNOWN',
    shortName: bankName?.split(' ')[0] ?? 'CBMS',
    ...DEFAULT_BRAND,
    tagline: bankName ? `${bankName} personal banking` : DEFAULT_BRAND.tagline,
  }
}

export function brandCssVars(brand: BankBrand): Record<string, string> {
  return {
    '--bank-primary': brand.primary,
    '--bank-primary-soft': brand.primarySoft,
    '--bank-accent': brand.accent,
    '--bank-surface': brand.surface,
    '--bank-surface-low': brand.surfaceLow,
    '--bank-on-primary': brand.onPrimary,
  }
}

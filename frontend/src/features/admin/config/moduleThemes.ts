import type { LucideIcon } from 'lucide-react'
import {
  Users,
  Landmark,
  UserCog,
  Wallet,
  ArrowLeftRight,
  HandCoins,
  CreditCard,
  Send,
  ShieldCheck,
  BarChart3,
  Shield,
  Bell,
  Settings,
  Headphones,
  Building2,
} from 'lucide-react'

export type ModuleAccent =
  | 'blue'
  | 'teal'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'emerald'
  | 'indigo'
  | 'cyan'
  | 'orange'
  | 'slate'

export interface ModuleTheme {
  accent: ModuleAccent
  icon: LucideIcon
  chip: string
  soft: string
  border: string
  text: string
  button: string
  glow: string
  bar: string
}

const limeButton =
  'bg-electric-lime text-admin-on-accent hover:bg-leaf-green shadow-[0_10px_24px_rgba(182,240,34,0.28)]'
const tealBar = 'bg-deep-teal'

/** Login-aligned accents (deep-teal + electric-lime) across all modules. */
const accents: Record<ModuleAccent, Omit<ModuleTheme, 'accent' | 'icon'>> = {
  blue: {
    chip: 'bg-admin-secondary-container text-admin-on-secondary-container',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-secondary-container/50',
    border: 'border-admin-outline-variant',
    text: 'text-deep-teal',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  teal: {
    chip: 'bg-admin-positive text-admin-on-positive',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-positive/50',
    border: 'border-admin-outline-variant',
    text: 'text-deep-teal',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  violet: {
    chip: 'bg-admin-secondary-container text-admin-on-secondary-container',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-surface-high',
    border: 'border-admin-outline-variant',
    text: 'text-deep-teal',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  amber: {
    chip: 'bg-amber-100 text-amber-900',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-amber-50',
    border: 'border-admin-outline-variant',
    text: 'text-amber-900',
    button: limeButton,
    glow: '',
    bar: 'bg-amber-700',
  },
  rose: {
    chip: 'bg-red-100 text-admin-error',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-red-50',
    border: 'border-admin-outline-variant',
    text: 'text-admin-error',
    button: limeButton,
    glow: '',
    bar: 'bg-admin-error',
  },
  emerald: {
    chip: 'bg-admin-positive text-admin-on-positive',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-positive/40',
    border: 'border-admin-outline-variant',
    text: 'text-admin-on-positive',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  indigo: {
    chip: 'bg-admin-secondary-container text-admin-on-secondary-container',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-secondary-container/50',
    border: 'border-admin-outline-variant',
    text: 'text-deep-teal',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  cyan: {
    chip: 'bg-admin-secondary-container text-admin-on-secondary-container',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-surface-high',
    border: 'border-admin-outline-variant',
    text: 'text-deep-teal',
    button: limeButton,
    glow: '',
    bar: tealBar,
  },
  orange: {
    chip: 'bg-amber-100 text-amber-900',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-amber-50',
    border: 'border-admin-outline-variant',
    text: 'text-amber-900',
    button: limeButton,
    glow: '',
    bar: 'bg-amber-700',
  },
  slate: {
    chip: 'bg-admin-surface-highest text-admin-on-surface-variant',
    soft: 'from-admin-surface-low via-admin-surface-lowest to-admin-surface-high',
    border: 'border-admin-outline-variant',
    text: 'text-admin-on-surface',
    button: limeButton,
    glow: '',
    bar: 'bg-deep-teal',
  },
}

export const MODULE_THEMES = {
  users: { accent: 'blue', icon: Users, ...accents.blue },
  branches: { accent: 'teal', icon: Landmark, ...accents.teal },
  employees: { accent: 'indigo', icon: UserCog, ...accents.indigo },
  accounts: { accent: 'emerald', icon: Wallet, ...accents.emerald },
  transactions: { accent: 'cyan', icon: ArrowLeftRight, ...accents.cyan },
  loans: { accent: 'amber', icon: HandCoins, ...accents.amber },
  cards: { accent: 'violet', icon: CreditCard, ...accents.violet },
  fundTransfers: { accent: 'orange', icon: Send, ...accents.orange },
  kyc: { accent: 'rose', icon: ShieldCheck, ...accents.rose },
  reports: { accent: 'indigo', icon: BarChart3, ...accents.indigo },
  security: { accent: 'slate', icon: Shield, ...accents.slate },
  notifications: { accent: 'blue', icon: Bell, ...accents.blue },
  settings: { accent: 'teal', icon: Settings, ...accents.teal },
  support: { accent: 'rose', icon: Headphones, ...accents.rose },
  banks: { accent: 'emerald', icon: Building2, ...accents.emerald },
} as const satisfies Record<string, ModuleTheme>

export type ModuleThemeKey = keyof typeof MODULE_THEMES

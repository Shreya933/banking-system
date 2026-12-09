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

const accents: Record<ModuleAccent, Omit<ModuleTheme, 'accent' | 'icon'>> = {
  blue: {
    chip: 'bg-blue-100 text-blue-700',
    soft: 'from-blue-50 via-white to-sky-50',
    border: 'border-blue-100',
    text: 'text-blue-700',
    button: 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/25',
    glow: 'shadow-[0_12px_30px_rgba(37,99,235,0.12)]',
    bar: 'bg-gradient-to-r from-blue-500 to-sky-400',
  },
  teal: {
    chip: 'bg-teal-100 text-teal-700',
    soft: 'from-teal-50 via-white to-cyan-50',
    border: 'border-teal-100',
    text: 'text-teal-700',
    button: 'bg-teal-600 hover:bg-teal-500 shadow-teal-600/25',
    glow: 'shadow-[0_12px_30px_rgba(13,148,136,0.12)]',
    bar: 'bg-gradient-to-r from-teal-500 to-emerald-400',
  },
  violet: {
    chip: 'bg-violet-100 text-violet-700',
    soft: 'from-violet-50 via-white to-fuchsia-50',
    border: 'border-violet-100',
    text: 'text-violet-700',
    button: 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/25',
    glow: 'shadow-[0_12px_30px_rgba(124,58,237,0.12)]',
    bar: 'bg-gradient-to-r from-violet-500 to-fuchsia-400',
  },
  amber: {
    chip: 'bg-amber-100 text-amber-800',
    soft: 'from-amber-50 via-white to-orange-50',
    border: 'border-amber-100',
    text: 'text-amber-800',
    button: 'bg-amber-500 hover:bg-amber-400 shadow-amber-500/25',
    glow: 'shadow-[0_12px_30px_rgba(245,158,11,0.14)]',
    bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
  },
  rose: {
    chip: 'bg-rose-100 text-rose-700',
    soft: 'from-rose-50 via-white to-pink-50',
    border: 'border-rose-100',
    text: 'text-rose-700',
    button: 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25',
    glow: 'shadow-[0_12px_30px_rgba(225,29,72,0.12)]',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-400',
  },
  emerald: {
    chip: 'bg-emerald-100 text-emerald-700',
    soft: 'from-emerald-50 via-white to-teal-50',
    border: 'border-emerald-100',
    text: 'text-emerald-700',
    button: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25',
    glow: 'shadow-[0_12px_30px_rgba(5,150,105,0.12)]',
    bar: 'bg-gradient-to-r from-emerald-500 to-lime-400',
  },
  indigo: {
    chip: 'bg-indigo-100 text-indigo-700',
    soft: 'from-indigo-50 via-white to-blue-50',
    border: 'border-indigo-100',
    text: 'text-indigo-700',
    button: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25',
    glow: 'shadow-[0_12px_30px_rgba(79,70,229,0.12)]',
    bar: 'bg-gradient-to-r from-indigo-500 to-blue-400',
  },
  cyan: {
    chip: 'bg-cyan-100 text-cyan-700',
    soft: 'from-cyan-50 via-white to-sky-50',
    border: 'border-cyan-100',
    text: 'text-cyan-700',
    button: 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-600/25',
    glow: 'shadow-[0_12px_30px_rgba(8,145,178,0.12)]',
    bar: 'bg-gradient-to-r from-cyan-500 to-sky-400',
  },
  orange: {
    chip: 'bg-orange-100 text-orange-700',
    soft: 'from-orange-50 via-white to-amber-50',
    border: 'border-orange-100',
    text: 'text-orange-700',
    button: 'bg-orange-500 hover:bg-orange-400 shadow-orange-500/25',
    glow: 'shadow-[0_12px_30px_rgba(249,115,22,0.14)]',
    bar: 'bg-gradient-to-r from-orange-500 to-amber-400',
  },
  slate: {
    chip: 'bg-slate-100 text-slate-700',
    soft: 'from-slate-50 via-white to-slate-100',
    border: 'border-slate-200',
    text: 'text-slate-700',
    button: 'bg-slate-700 hover:bg-slate-600 shadow-slate-700/20',
    glow: 'shadow-[0_12px_30px_rgba(51,65,85,0.1)]',
    bar: 'bg-gradient-to-r from-slate-600 to-slate-400',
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

import { useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  Download,
  LayoutGrid,
  MoreHorizontal,
  Network,
  PiggyBank,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { CbmsBrandMark } from '@/features/public/components/CbmsBrandMark'
import { classNames } from '@/utils/format'

type PreviewTab = 'overview' | 'transactions' | 'banks' | 'loans' | 'analytics'

interface MonthlyFlowPoint {
  month: string
  inflow: number
  outflow: number
  x: number
  inflowY: number
  outflowY: number
}

const cashFlowData: MonthlyFlowPoint[] = [
  { month: 'Jan', inflow: 32, outflow: 22, x: 48, inflowY: 96, outflowY: 112 },
  { month: 'Feb', inflow: 39, outflow: 26, x: 112, inflowY: 86, outflowY: 105 },
  { month: 'Mar', inflow: 48, outflow: 29, x: 176, inflowY: 73, outflowY: 99 },
  { month: 'Apr', inflow: 68, outflow: 39, x: 240, inflowY: 45, outflowY: 84 },
  { month: 'May', inflow: 61, outflow: 34, x: 304, inflowY: 54, outflowY: 91 },
  { month: 'Jun', inflow: 74, outflow: 36, x: 368, inflowY: 36, outflowY: 88 },
]

const partnerBanks = [
  { name: 'Horizon Trust Bank', code: 'HTB', branches: 8, customers: '18,420', status: 'Active' },
  { name: 'Summit National Bank', code: 'SNB', branches: 7, customers: '15,210', status: 'Active' },
  { name: 'Aether Cooperative Bank', code: 'ACB', branches: 6, customers: '9,840', status: 'Active' },
  { name: 'Pearl Coastal Bank', code: 'PCB', branches: 4, customers: '5,280', status: 'Standby' },
]

const latestTransactions = [
  {
    name: 'NEFT Treasury Clearing',
    bank: 'Horizon Trust · HTB',
    amount: '₹48.90 L',
    channel: 'NEFT',
    status: 'Settled',
  },
  {
    name: 'UPI Merchant Settlement',
    bank: 'Summit National · SNB',
    amount: '₹12.40 L',
    channel: 'UPI',
    status: 'Verified',
  },
  {
    name: 'IMPS Inter-Branch Transfer',
    bank: 'Aether Coop · ACB',
    amount: '₹6.75 L',
    channel: 'IMPS',
    status: 'Settled',
  },
]

const tabs: Array<{ id: PreviewTab; label: string; icon: typeof LayoutGrid }> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'banks', label: 'Partner Banks', icon: Network },
  { id: 'loans', label: 'Deposits & Loans', icon: PiggyBank },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('overview')
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(3)
  const [period, setPeriod] = useState<'December 2026' | 'November 2026'>('December 2026')

  const activePoint = cashFlowData[selectedMonthIdx] ?? cashFlowData[3]
  const multiplier = period === 'December 2026' ? 1 : 0.92

  return (
    <div
      id="dashboard-preview"
      className="cbms-reveal cbms-reveal-delay-3 mx-auto max-w-[980px] rounded-[24px] border border-white/85 bg-white/55 p-1.5 shadow-[0_34px_95px_rgba(20,24,18,0.22)] backdrop-blur-sm sm:rounded-[30px] sm:p-2"
    >
      <div className="overflow-hidden rounded-[20px] border border-[#EDE6D5] bg-[linear-gradient(180deg,#FFF7E2_0%,#FCF9F0_26%,#FFFFFF_58%)] text-left sm:rounded-[24px]">
        {/* Miniature App Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8D7]/80 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <CbmsBrandMark size="sm" variant="light" />
            <span className="text-[13px] font-semibold tracking-tight text-[#16181D]">CBMS</span>
          </div>

          <div
            className="hidden items-center gap-1 rounded-full border border-[#ECE4D2] bg-white/80 p-1 shadow-[0_1px_4px_rgba(0,0,0,0.03)] md:flex"
            role="tablist"
            aria-label="Dashboard preview tabs"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={classNames(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all',
                    isActive
                      ? 'bg-[#16181D] text-white shadow-sm'
                      : 'text-[#5C5951] hover:bg-[#F5F0E4] hover:text-[#16181D]',
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden h-7 w-7 items-center justify-center rounded-full border border-[#EAE2D0] bg-white/90 text-[#5C5951] sm:inline-flex">
              <Search className="h-3.5 w-3.5" />
            </span>
            <span className="hidden h-7 w-7 items-center justify-center rounded-full border border-[#EAE2D0] bg-white/90 text-[#5C5951] sm:inline-flex">
              <Settings className="h-3.5 w-3.5" />
            </span>
            <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#EAE2D0] bg-white/90 text-[#5C5951]">
              <Bell className="h-3.5 w-3.5" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#EA580C]" />
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2D0] bg-white/95 py-0.5 pr-2 pl-1">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16181D] text-[9px] font-semibold text-white">
                AD
              </span>
              <ChevronDown className="h-3 w-3 text-[#6E6C66]" />
            </div>
          </div>
        </div>

        {/* Sub-header Toolbar */}
        <div className="flex flex-col justify-between gap-3 px-4 pt-4 pb-3 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-[#141413] sm:text-[17px]">
              Centralized Banking Overview
            </h2>
            <p className="mt-0.5 text-[11px] text-[#747169]">
              Unified intelligence across 4 participating banks &amp; 25 active branches
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-[#E7E0CF] bg-white/90 py-1 pr-1 pl-3 text-[11px] text-[#85827A] sm:flex">
              <span>Ask CBMS intelligence...</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#16181D] text-white">
                <Sparkles className="h-2.5 w-2.5" />
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setPeriod((prev) =>
                  prev === 'December 2026' ? 'November 2026' : 'December 2026',
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E0CF] bg-white/90 px-3 py-1 text-[11px] font-medium text-[#2E2D29] transition hover:bg-[#FAF6EB]"
            >
              <Calendar className="h-3 w-3 text-[#6E6C66]" />
              {period}
              <ChevronDown className="h-3 w-3 text-[#6E6C66]" />
            </button>

            <span className="hidden h-7 w-7 items-center justify-center rounded-full border border-[#E7E0CF] bg-white/90 text-[#5C5951] sm:inline-flex">
              <Download className="h-3 w-3" />
            </span>
            <span className="hidden h-7 w-7 items-center justify-center rounded-full border border-[#E7E0CF] bg-white/90 text-[#5C5951] sm:inline-flex">
              <SlidersHorizontal className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Mobile Tab Selector */}
        <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 md:hidden">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={classNames(
                'shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition',
                activeTab === tab.id
                  ? 'bg-[#16181D] text-white'
                  : 'border border-[#EAE3D3] bg-white text-[#5C5951]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Bento Body */}
        <div className="px-4 pb-10 sm:px-6 sm:pb-12">
          {activeTab === 'overview' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              {/* KPI 1: Consolidated Liquidity */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,19,0.025)] lg:col-span-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16181D] text-white">
                      <Wallet className="h-3 w-3" />
                    </span>
                    <span className="text-[11.5px] font-medium text-[#4D4B45]">
                      Total Liquidity
                    </span>
                  </div>
                  <MoreHorizontal className="h-3.5 w-3.5 text-[#9C9990]" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-[20px] font-semibold tracking-tight text-[#141413] tabular-nums">
                    ₹{(48.25 * multiplier).toFixed(2)} Cr
                  </span>
                  <span className="rounded-full bg-[#EAF8EE] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                    ↑ 10.6%
                  </span>
                </div>
                <p className="mt-2 text-[10.5px] text-[#7D7A72]">
                  Increased <span className="font-medium text-[#15803D]">+₹4.62 Cr</span> from last month
                </p>
              </div>

              {/* KPI 2: Monthly Inflows */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,19,0.025)] lg:col-span-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16181D] text-white">
                      <ArrowDownLeft className="h-3 w-3" />
                    </span>
                    <span className="text-[11.5px] font-medium text-[#4D4B45]">
                      Monthly Inflows
                    </span>
                  </div>
                  <MoreHorizontal className="h-3.5 w-3.5 text-[#9C9990]" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-[20px] font-semibold tracking-tight text-[#141413] tabular-nums">
                    ₹{(14.12 * multiplier).toFixed(2)} Cr
                  </span>
                  <span className="rounded-full bg-[#EAF8EE] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                    ↑ 16.4%
                  </span>
                </div>
                <p className="mt-2 text-[10.5px] text-[#7D7A72]">
                  Increased <span className="font-medium text-[#15803D]">+₹1.98 Cr</span> from last month
                </p>
              </div>

              {/* KPI 3: Loan & Outflows */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,19,0.025)] lg:col-span-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16181D] text-white">
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                    <span className="text-[11.5px] font-medium text-[#4D4B45]">
                      Disbursements
                    </span>
                  </div>
                  <MoreHorizontal className="h-3.5 w-3.5 text-[#9C9990]" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-[20px] font-semibold tracking-tight text-[#141413] tabular-nums">
                    ₹{(6.84 * multiplier).toFixed(2)} Cr
                  </span>
                  <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-semibold text-[#DC2626]">
                    ↑ 5.2%
                  </span>
                </div>
                <p className="mt-2 text-[10.5px] text-[#7D7A72]">
                  Active across <span className="font-medium text-[#141413]">25 branches</span>
                </p>
              </div>

              {/* Right Tall Card: Portfolio Mix Donut */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#ECE6D8] bg-white p-4 shadow-[0_2px_10px_rgba(20,20,19,0.025)] sm:col-span-2 lg:col-span-3 lg:row-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#141413]">Channel Insights</span>
                  <MoreHorizontal className="h-3.5 w-3.5 text-[#9C9990]" />
                </div>

                <div className="relative mx-auto my-3 flex h-[142px] w-[142px] items-center justify-center">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                    {/* Track */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#F1EFE9"
                      strokeWidth="15"
                    />
                    {/* 50% Savings & CASA (Charcoal) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#1D1F25"
                      strokeWidth="15"
                      strokeDasharray="134 276.5"
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                    {/* 25% Term Deposits (Indigo) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#6D4AFF"
                      strokeWidth="15"
                      strokeDasharray="64 276.5"
                      strokeDashoffset="-142"
                      strokeLinecap="round"
                    />
                    {/* 25% Digital Rails (Cool Stone) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="15"
                      strokeDasharray="62 276.5"
                      strokeDashoffset="-212"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[19px] font-bold tracking-tight text-[#141413] tabular-nums">
                      48K+
                    </span>
                    <span className="text-[9.5px] font-medium text-[#7D7A72]">Accounts</span>
                  </div>

                  {/* Callout Chips */}
                  <span className="absolute top-2 left-0 rounded-full border border-[#ECE6D8] bg-white px-1.5 py-0.5 text-[9.5px] font-semibold text-[#141413] shadow-sm">
                    25%
                  </span>
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full border border-[#ECE6D8] bg-white px-1.5 py-0.5 text-[9.5px] font-semibold text-[#141413] shadow-sm">
                    50%
                  </span>
                  <span className="absolute bottom-2 left-1 rounded-full border border-[#ECE6D8] bg-white px-1.5 py-0.5 text-[9.5px] font-semibold text-[#6D4AFF] shadow-sm">
                    25%
                  </span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-[#5C5951]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#1D1F25]" />
                      Savings
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#6D4AFF]" />
                      Deposits
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
                      Digital
                    </span>
                  </div>
                  <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#7D7A72]">
                    UPI, IMPS &amp; NEFT digital clearing increased 22% across participating banks
                    this quarter.
                  </p>
                </div>
              </div>

              {/* Middle-Left Wide Card: Interactive Cash Flow Chart */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 shadow-[0_2px_10px_rgba(20,20,19,0.025)] sm:col-span-2 lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#141413]">
                    Clearing &amp; Cash Flow
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E0CF] bg-[#FAF8F3] px-2.5 py-0.5 text-[10.5px] font-medium text-[#4D4B45]">
                      Jan–June 2026
                      <ChevronDown className="h-3 w-3" />
                    </span>
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E7E0CF] text-[#6E6C66]">
                      <Download className="h-3 w-3" />
                    </span>
                  </div>
                </div>

                <div className="relative mt-3">
                  <svg viewBox="0 0 404 148" className="h-[146px] w-full overflow-visible">
                    <defs>
                      <linearGradient id="cbmsCashFlowFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#6D4AFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Grid Lines & Y Labels */}
                    {[
                      { y: 24, label: '₹80Cr' },
                      { y: 54, label: '₹60Cr' },
                      { y: 84, label: '₹40Cr' },
                      { y: 114, label: '₹20Cr' },
                    ].map((tick) => (
                      <g key={tick.label}>
                        <line
                          x1="36"
                          y1={tick.y}
                          x2="388"
                          y2={tick.y}
                          stroke="#F1EDE3"
                          strokeWidth="1"
                        />
                        <text
                          x="2"
                          y={tick.y + 3}
                          fontSize="8.5"
                          fill="#9C9990"
                          fontFamily="Inter, sans-serif"
                        >
                          {tick.label}
                        </text>
                      </g>
                    ))}

                    {/* Area Under Inflow */}
                    <path
                      d="M48,96 C80,92 88,88 112,86 C138,83 150,78 176,73 C202,68 214,48 240,45 C266,42 278,56 304,54 C330,52 344,40 368,36 L368,122 L48,122 Z"
                      fill="url(#cbmsCashFlowFill)"
                    />

                    {/* Inflow Line (Indigo) */}
                    <path
                      d="M48,96 C80,92 88,88 112,86 C138,83 150,78 176,73 C202,68 214,48 240,45 C266,42 278,56 304,54 C330,52 344,40 368,36"
                      fill="none"
                      stroke="#6D4AFF"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Outflow Line (Charcoal) */}
                    <path
                      d="M48,112 C80,108 88,106 112,105 C138,103 150,101 176,99 C202,97 214,84 240,84 C266,84 278,91 304,91 C330,91 344,89 368,88"
                      fill="none"
                      stroke="#27272A"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />

                    {/* Active Vertical Marker */}
                    <line
                      x1={activePoint.x}
                      y1="22"
                      x2={activePoint.x}
                      y2="122"
                      stroke="#6D4AFF"
                      strokeOpacity="0.45"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.inflowY}
                      r="4"
                      fill="#6D4AFF"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.outflowY}
                      r="3.5"
                      fill="#16181D"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />

                    {/* Tooltip Card inside SVG */}
                    <g
                      transform={`translate(${Math.min(Math.max(activePoint.x - 52, 42), 278)}, 4)`}
                    >
                      <rect
                        width="112"
                        height="28"
                        rx="7"
                        fill="#FFFFFF"
                        stroke="#E7E0CF"
                        strokeWidth="1"
                      />
                      <text
                        x="10"
                        y="12"
                        fontSize="7.5"
                        fill="#7D7A72"
                        fontFamily="Inter, sans-serif"
                      >
                        Inflow | Outflow
                      </text>
                      <text
                        x="10"
                        y="22"
                        fontSize="9"
                        fontWeight="700"
                        fill="#141413"
                        fontFamily="Inter, sans-serif"
                      >
                        ₹{activePoint.inflow}Cr · ₹{activePoint.outflow}Cr
                      </text>
                    </g>

                    {/* Interactive Month Targets */}
                    {cashFlowData.map((point, index) => (
                      <g
                        key={point.month}
                        onClick={() => setSelectedMonthIdx(index)}
                        onMouseEnter={() => setSelectedMonthIdx(index)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={point.x - 24}
                          y="18"
                          width="48"
                          height="122"
                          fill="transparent"
                        />
                        <text
                          x={point.x}
                          y="138"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight={index === selectedMonthIdx ? '700' : '500'}
                          fill={index === selectedMonthIdx ? '#141413' : '#85827A'}
                          fontFamily="Inter, sans-serif"
                        >
                          {point.month}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Middle-Right Orange Accent Card: CBMS Smart Insight */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#FF7A2F_0%,#F05A17_55%,#DC4809_100%)] p-4 text-white shadow-[0_14px_30px_rgba(234,88,12,0.28)] lg:col-span-3">
                <div
                  className="pointer-events-none absolute -right-5 -bottom-5 h-24 w-24 rounded-full bg-white/10"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-2 left-3 h-10 w-10 rounded-lg border-4 border-white/10"
                  aria-hidden="true"
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                      <Sparkles className="h-3.5 w-3.5" />
                      CBMS Insight
                    </span>
                    <MoreHorizontal className="h-3.5 w-3.5 text-white/75" />
                  </div>
                  <p className="mt-3 text-[11.5px] leading-relaxed text-white/95">
                    Inter-bank clearing volume rose 18% this week. Rebalance branch liquidity pools
                    ahead of Friday settlement.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('banks')}
                  className="relative z-10 mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#141413] shadow-sm transition hover:bg-[#FAF8F3]"
                >
                  View Banks
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              {/* Bottom Left: Participating Bank Summary */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,19,0.025)] sm:col-span-2 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                    <span className="text-[12.5px] font-semibold text-[#141413]">
                      Participating Bank Network
                    </span>
                  </div>
                  <span className="rounded-full bg-[#EAF8EE] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                    99.9% Uptime
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {partnerBanks.slice(0, 3).map((bank) => (
                    <div
                      key={bank.code}
                      className="rounded-xl border border-[#F0EAE0] bg-[#FCFBF7] px-3 py-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-wider text-[#6D4AFF]">
                          {bank.code}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                      </div>
                      <p className="mt-1 truncate text-[11px] font-semibold text-[#141413]">
                        {bank.name}
                      </p>
                      <p className="text-[10px] text-[#7D7A72]">
                        {bank.branches} branches · {bank.customers}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Right: Latest Transactions */}
              <div className="rounded-2xl border border-[#ECE6D8] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,19,0.025)] sm:col-span-2 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-[#141413]">
                    Latest Transactions
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E0CF] bg-[#FAF8F3] px-2.5 py-0.5 text-[10px] font-medium text-[#5C5951]">
                    Last 7 Days
                    <ChevronDown className="h-2.5 w-2.5" />
                  </span>
                </div>
                <div className="mt-2.5 divide-y divide-[#F2EDE2]">
                  {latestTransactions.map((tx) => (
                    <div
                      key={tx.name}
                      className="flex items-center justify-between gap-2 py-1.5 text-[11px]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#141413]">{tx.name}</p>
                        <p className="truncate text-[10px] text-[#7D7A72]">{tx.bank}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="rounded-md bg-[#F5F1E8] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#4D4B45]">
                          {tx.channel}
                        </span>
                        <span className="font-semibold text-[#141413] tabular-nums">
                          {tx.amount}
                        </span>
                        <span className="hidden rounded-full bg-[#EAF8EE] px-2 py-0.5 text-[9.5px] font-semibold text-[#15803D] sm:inline-block">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'transactions' ? (
            <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#F2EDE2] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Multi-Bank Settlement Ledger
                  </h3>
                  <p className="text-[11px] text-[#7D7A72]">
                    Live UPI, IMPS, NEFT &amp; RTGS clearing across participating banks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="rounded-full bg-[#16181D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Back to Overview
                </button>
              </div>
              <div className="mt-3 divide-y divide-[#F2EDE2]">
                {latestTransactions.map((tx) => (
                  <div
                    key={tx.name}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#141413]">{tx.name}</p>
                      <p className="text-[11px] text-[#7D7A72]">{tx.bank}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-md bg-[#F5F1E8] px-2 py-0.5 text-[10.5px] font-semibold text-[#4D4B45]">
                        {tx.channel}
                      </span>
                      <span className="font-semibold text-[#141413] tabular-nums">{tx.amount}</span>
                      <span className="rounded-full bg-[#EAF8EE] px-2.5 py-0.5 text-[10px] font-semibold text-[#15803D]">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === 'banks' ? (
            <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#F2EDE2] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Connected Participating Banks
                  </h3>
                  <p className="text-[11px] text-[#7D7A72]">
                    Centralized oversight across 25 regional branches and 48,750+ customer profiles
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="rounded-full bg-[#16181D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Back to Overview
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {partnerBanks.map((bank) => (
                  <div
                    key={bank.code}
                    className="rounded-xl border border-[#ECE6D8] bg-[#FCFBF7] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-[#16181D] px-2 py-0.5 text-[10px] font-semibold text-white">
                        {bank.code}
                      </span>
                      <span
                        className={classNames(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          bank.status === 'Active'
                            ? 'bg-[#EAF8EE] text-[#15803D]'
                            : 'bg-[#FEF3C7] text-[#B45309]',
                        )}
                      >
                        {bank.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs font-semibold text-[#141413]">{bank.name}</p>
                    <p className="mt-1 text-[11px] text-[#7D7A72]">
                      {bank.branches} Branches · {bank.customers} Customers
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === 'loans' ? (
            <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#F2EDE2] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Wealth, Fixed Deposits &amp; Loan Book
                  </h3>
                  <p className="text-[11px] text-[#7D7A72]">
                    Transparent deposit yields and verified loan approvals across branches
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="rounded-full bg-[#16181D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Back to Overview
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Retail & Term Deposits', value: '₹19.40 Cr', note: '7.10% avg annual yield' },
                  { label: 'Active Business Credit', value: '₹12.85 Cr', note: '98.4% repayment health' },
                  { label: 'Approved KYC Files', value: '99.2%', note: '24×7 automated screening' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#ECE6D8] bg-[#FCFBF7] p-3.5"
                  >
                    <p className="text-[11px] text-[#7D7A72]">{item.label}</p>
                    <p className="mt-1.5 text-lg font-semibold text-[#141413] tabular-nums">
                      {item.value}
                    </p>
                    <p className="mt-1 text-[10.5px] text-[#15803D]">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === 'analytics' ? (
            <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#F2EDE2] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Platform Operations &amp; Role Telemetry
                  </h3>
                  <p className="text-[11px] text-[#7D7A72]">
                    Real-time health across System Admin, Branch Manager &amp; Customer portals
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="rounded-full bg-[#16181D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Back to Overview
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { role: 'System Administrators', detail: 'Multi-bank controls, KYC & audit logs', status: '256-bit Encrypted' },
                  { role: 'Branch Managers', detail: 'Regional branch queues & service approvals', status: '25 Active Hubs' },
                  { role: 'Customer Portals', detail: 'Instant transfers, cards & statements', status: '48K+ Customers' },
                ].map((item) => (
                  <div
                    key={item.role}
                    className="rounded-xl border border-[#ECE6D8] bg-[#FCFBF7] p-3.5"
                  >
                    <span className="rounded-full bg-[#EAF8EE] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                      {item.status}
                    </span>
                    <p className="mt-2 text-xs font-semibold text-[#141413]">{item.role}</p>
                    <p className="mt-1 text-[11px] text-[#7D7A72]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

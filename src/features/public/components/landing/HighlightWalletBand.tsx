import {
  ArrowLeftRight,
  ArrowUpRight,
  Building2,
  Check,
  CreditCard,
  Plus,
  Send,
  UserCheck,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PUBLIC_ROUTES } from '@/app/routeConfig'
import { ACCOUNTS, type AccountCode } from '@/features/public/data/landingData'

type WidgetMode = 'balance' | 'transfer' | 'pay'

const ACCOUNT_CODES: AccountCode[] = ['HTB', 'SNB', 'ACB', 'PCB']

export function HighlightWalletBand() {
  const [selectedAccount, setSelectedAccount] = useState<AccountCode>('HTB')
  const [balances, setBalances] = useState<Record<AccountCode, number>>({
    HTB: ACCOUNTS.HTB.initialBalance,
    SNB: ACCOUNTS.SNB.initialBalance,
    ACB: ACCOUNTS.ACB.initialBalance,
    PCB: ACCOUNTS.PCB.initialBalance,
  })
  const [mode, setMode] = useState<WidgetMode>('balance')
  const [targetAccount, setTargetAccount] = useState<AccountCode>('SNB')
  const [amountInput, setAmountInput] = useState('5000')
  const [payee, setPayee] = useState('support@cbms.demo')
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const info = ACCOUNTS[selectedAccount]
  const currentBalance = balances[selectedAccount]
  const numericAmount = Math.max(0, Number.parseFloat(amountInput) || 0)

  const formatMoney = (val: number) =>
    `₹${val.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const handleCycleAccount = () => {
    const idx = ACCOUNT_CODES.indexOf(selectedAccount)
    const next = ACCOUNT_CODES[(idx + 1) % ACCOUNT_CODES.length]
    setSelectedAccount(next)
    if (next === targetAccount) setTargetAccount(selectedAccount)
    setFeedbackMessage(null)
  }

  const handleQuickDeposit = () => {
    setBalances((prev) => ({
      ...prev,
      [selectedAccount]: prev[selectedAccount] + 1000,
    }))
    setFeedbackMessage(`Added ${formatMoney(1000)} to ${info.bankName}`)
  }

  const handleExecuteTransfer = () => {
    if (numericAmount <= 0 || numericAmount > currentBalance) {
      setFeedbackMessage('Enter an amount within your available balance.')
      return
    }
    setBalances((prev) => ({
      ...prev,
      [selectedAccount]: prev[selectedAccount] - numericAmount,
      [targetAccount]: prev[targetAccount] + numericAmount,
    }))
    setFeedbackMessage(
      `Transferred ${formatMoney(numericAmount)} to ${ACCOUNTS[targetAccount].bankName}`,
    )
    setMode('balance')
  }

  const handleExecutePay = () => {
    if (numericAmount <= 0 || numericAmount > currentBalance) {
      setFeedbackMessage('Enter an amount within your available balance.')
      return
    }
    if (!payee.includes('@')) {
      setFeedbackMessage('Enter a valid payee email or handle.')
      return
    }
    setBalances((prev) => ({
      ...prev,
      [selectedAccount]: prev[selectedAccount] - numericAmount,
    }))
    setFeedbackMessage(`Paid ${formatMoney(numericAmount)} to ${payee}`)
    setMode('balance')
  }

  const steps = [
    {
      icon: UserCheck,
      title: 'Onboard once with guided KYC',
      description:
        'Register as a customer and complete verification linked to a participating bank.',
    },
    {
      icon: Building2,
      title: 'Connect branches and accounts',
      description:
        'Access savings, cards and transfers across Horizon, Summit, Aether and Pearl.',
    },
    {
      icon: CreditCard,
      title: 'Operate securely by role',
      description:
        'Admin, manager and customer portals stay separated with encrypted session controls.',
    },
  ]

  return (
    <section id="wallet" className="w-full scroll-mt-24 bg-electric-lime py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 sm:px-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="flex min-h-[320px] flex-col justify-between rounded-xl bg-light-primary p-7 text-white shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 rounded-full border border-light-outline bg-light-primary-container p-1">
                {ACCOUNT_CODES.map((code) => {
                  const active = code === selectedAccount
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setSelectedAccount(code)
                        if (code === targetAccount) setTargetAccount(selectedAccount)
                        setFeedbackMessage(null)
                      }}
                      className={`h-7 cursor-pointer rounded-full px-3 font-mono text-xs font-semibold transition-colors duration-150 ${
                        active
                          ? 'bg-electric-lime text-light-primary'
                          : 'text-light-on-primary-container hover:text-white'
                      }`}
                    >
                      {code}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={handleCycleAccount}
                aria-label="Cycle active account"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-light-outline bg-light-primary-container text-light-on-primary-container transition-colors hover:border-electric-lime hover:text-electric-lime"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="my-6 flex flex-col gap-2">
              {mode === 'balance' && (
                <>
                  <div className="flex items-center justify-between gap-2 text-xs text-light-on-primary-container/75">
                    <span>
                      {info.bankName} · {info.name}
                    </span>
                    <span className="font-mono tabular-nums">
                      {info.accountLabel}: {info.accountValue}
                    </span>
                  </div>
                  <div className="font-headline text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                    {formatMoney(currentBalance)}
                  </div>
                </>
              )}

              {mode === 'transfer' && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-light-on-primary-container/80">
                    <span>
                      Transfer from {selectedAccount} (Avail:{' '}
                      <span className="tabular-nums">{formatMoney(currentBalance)}</span>)
                    </span>
                    <span className="font-mono text-electric-lime">IMPS · Instant</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-light-on-primary-container/70">
                        Amount (₹)
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="h-10 rounded-lg border border-light-outline bg-light-primary-container px-3 font-mono text-sm text-white tabular-nums focus:border-electric-lime focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-light-on-primary-container/70">
                        To bank
                      </span>
                      <select
                        aria-label="Target account"
                        value={targetAccount}
                        onChange={(e) => setTargetAccount(e.target.value as AccountCode)}
                        className="h-10 rounded-lg border border-light-outline bg-light-primary-container px-2 font-mono text-xs text-white focus:border-electric-lime focus:outline-none"
                      >
                        {ACCOUNT_CODES.filter((c) => c !== selectedAccount).map((c) => (
                          <option key={c} value={c}>
                            {c} · {ACCOUNTS[c].name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {mode === 'pay' && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-light-on-primary-container/80">
                    <span>Pay bills ({selectedAccount})</span>
                    <span className="font-mono text-electric-lime">UPI · Secure</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-light-on-primary-container/70">
                        Payee
                      </span>
                      <input
                        type="email"
                        value={payee}
                        onChange={(e) => setPayee(e.target.value)}
                        className="h-10 rounded-lg border border-light-outline bg-light-primary-container px-3 text-sm text-white focus:border-electric-lime focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-light-on-primary-container/70">
                        Amount (₹)
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="h-10 rounded-lg border border-light-outline bg-light-primary-container px-3 font-mono text-sm text-white tabular-nums focus:border-electric-lime focus:outline-none"
                      />
                    </label>
                  </div>
                </div>
              )}

              {feedbackMessage ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-electric-lime">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>{feedbackMessage}</span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleQuickDeposit}
                  aria-label="Add simulated funds"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-light-outline bg-light-primary-container text-white transition-colors hover:border-electric-lime hover:text-electric-lime"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode((prev) => (prev === 'transfer' ? 'balance' : 'transfer'))
                    setFeedbackMessage(null)
                  }}
                  className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                    mode === 'transfer'
                      ? 'border-white bg-white text-light-primary'
                      : 'border-light-outline bg-light-primary-container text-white hover:border-white'
                  }`}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>Transfer</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode((prev) => (prev === 'pay' ? 'balance' : 'pay'))
                    setFeedbackMessage(null)
                  }}
                  className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                    mode === 'pay'
                      ? 'border-white bg-white text-light-primary'
                      : 'border-light-outline bg-light-primary-container text-white hover:border-white'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Pay Bills</span>
                </button>
              </div>

              {mode === 'balance' ? (
                <Link
                  to={PUBLIC_ROUTES.register}
                  aria-label="Get Started"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-electric-lime text-light-primary transition-all hover:brightness-95"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'transfer') handleExecuteTransfer()
                    else handleExecutePay()
                  }}
                  aria-label={mode === 'transfer' ? 'Confirm transfer' : 'Confirm payment'}
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-electric-lime text-light-primary transition-all hover:brightness-95"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div id="steps" className="flex scroll-mt-24 flex-col gap-7 lg:col-span-6">
          <h2 className="font-headline text-3xl font-semibold tracking-tight text-balance text-light-primary sm:text-[36px] sm:leading-[44px]">
            Security and trust at the core of every session.
          </h2>

          <div className="flex flex-col gap-5">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.title} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-forest-green/30 bg-leaf-green text-forest-green">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <h3 className="font-headline text-base font-bold text-light-primary">
                      0{index + 1}. {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-light-primary/80">
                      {step.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

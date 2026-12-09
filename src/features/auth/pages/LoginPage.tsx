import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import loginSideImage from '@/assets/login-side-0.png'
import { useAuth } from '@/features/auth/context/AuthContext'
import { DEMO_ACCOUNTS } from '@/features/auth/data/demoAccounts'
import { getHomeForRole } from '@/services/authService'
import { classNames } from '@/utils/format'

const inputClassName =
  'w-full rounded-full border border-light-outline-variant bg-white px-4 py-3 text-[15px] text-light-on-surface outline-none transition placeholder:text-light-outline hover:border-deep-teal/50 focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@novabank.com')
  const [password, setPassword] = useState('Admin@123')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeDemo, setActiveDemo] = useState(DEMO_ACCOUNTS[0]?.email ?? '')
  const selectedRole =
    DEMO_ACCOUNTS.find((account) => account.email === activeDemo)?.user.role ?? 'customer'
  const createAccountPath =
    selectedRole === 'admin'
      ? '/register/admin'
      : selectedRole === 'manager'
        ? '/register/manager'
        : '/register'
  const createAccountPrompt =
    selectedRole === 'admin'
      ? 'New admin?'
      : selectedRole === 'manager'
        ? 'New manager?'
        : 'New customer?'
  const createAccountLabel =
    selectedRole === 'admin'
      ? 'Create Admin Account'
      : selectedRole === 'manager'
        ? 'Create Manager Account'
        : 'Create Account'

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    setLoading(true)
    try {
      const user = login(email, password)
      if (remember) {
        localStorage.setItem('novabank_remember_email', email)
      } else {
        localStorage.removeItem('novabank_remember_email')
      }
      navigate(getHomeForRole(user.role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cbms-reveal flex w-full flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-center lg:gap-8">
      <div className="hidden shrink-0 items-center justify-center lg:flex">
        <img
          src={loginSideImage}
          alt="Minimalist line-art illustration of a person working on a laptop"
          className="h-auto w-[200px] object-contain drop-shadow-sm xl:w-[220px]"
        />
      </div>

      <section className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-xl border border-light-outline-variant bg-white shadow-[0_20px_50px_rgba(15,104,102,0.12)] md:grid-cols-2">
        <div className="flex flex-col justify-between gap-6 bg-deep-teal p-6 text-white sm:p-7">
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-widest text-electric-lime uppercase">
              Secure Access
            </span>
            <h1 className="font-headline text-[24px] leading-tight font-semibold text-white">
              Welcome back to CBMS
            </h1>
            <p className="text-[15px] leading-[22px] text-pretty text-white/85">
              Sign in with a demonstration account. Mock authentication is for frontend prototyping
              only and is not production security.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {DEMO_ACCOUNTS.map((account) => {
              const isActive = activeDemo === account.email
              return (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email)
                    setPassword(account.password)
                    setActiveDemo(account.email)
                    setError('')
                  }}
                  className={classNames(
                    'flex w-full flex-col gap-1 rounded-md border px-4 py-3 text-left transition',
                    isActive
                      ? 'border-electric-lime bg-forest-green/55 shadow-[0_0_0_1px_rgba(182,240,34,0.35)]'
                      : 'border-white/20 bg-forest-green/40 hover:border-electric-lime/80 hover:bg-forest-green/50',
                  )}
                >
                  <span className="text-[15px] font-semibold capitalize text-white">
                    {account.user.role}
                  </span>
                  <span className="text-[12px] text-white/80">
                    {account.email} / {account.password}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col justify-center gap-5 bg-white p-6 sm:p-7">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-[28px] leading-tight font-semibold text-light-on-surface sm:text-[32px]">
              Login
            </h2>
            <p className="text-[15px] leading-[22px] text-pretty text-light-on-surface-variant">
              Access your role-specific banking workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-[15px]">
              <span className="font-medium text-light-on-surface">Email / Username</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
                autoComplete="username"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[15px]">
              <span className="font-medium text-light-on-surface">Password</span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClassName} pr-12`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 flex items-center justify-center text-light-on-surface-variant transition hover:text-deep-teal"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] text-light-on-surface-variant">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded-sm accent-deep-teal"
                />
                Remember me
              </label>
              <button
                type="button"
                className="text-[14px] font-medium text-deep-teal transition hover:text-forest-green"
              >
                Forgot password?
              </button>
            </div>

            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-electric-lime text-[15px] leading-none font-semibold text-light-primary shadow-[0_10px_24px_rgba(182,240,34,0.28)] transition hover:-translate-y-0.5 hover:bg-leaf-green disabled:opacity-70"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>

            <p className="text-center text-[14px] text-light-on-surface-variant">
              {createAccountPrompt}{' '}
              <Link
                to={createAccountPath}
                className="font-semibold text-deep-teal transition hover:text-forest-green"
              >
                {createAccountLabel}
              </Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  )
}

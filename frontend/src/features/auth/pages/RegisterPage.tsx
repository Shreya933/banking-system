import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import authSideImage from '@/assets/auth-side.png'
import { useAuth } from '@/features/auth/context/AuthContext'
import { fetchBanks, fetchBranches } from '@/services/bankingApi'
import { getHomeForRole } from '@/services/authService'

const fieldClassName =
  'w-full rounded-sm border border-light-outline-variant bg-white px-4 py-2.5 text-[15px] text-light-on-surface outline-none transition placeholder:text-light-outline hover:border-deep-teal/50 focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20'

const COPY = {
  title: 'Create Customer Account',
  subtitle:
    'Public registration creates customer accounts only and associates them with a participating bank. Administrator and branch manager accounts are provisioned by authorized administrators.',
  successDetail:
    'Your customer profile is linked to the selected participating bank and branch. KYC verification has been queued for branch review.',
  continueLabel: 'Continue to Customer Dashboard',
}

export function RegisterPage() {
  const { role: roleParam } = useParams<{ role?: string }>()
  const { register } = useAuth()
  const navigate = useNavigate()
  const [banks, setBanks] = useState<Array<{ id: string; name: string; code: string }>>([])
  const [branches, setBranches] = useState<Array<{ id: string; name: string; code: string }>>([])
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    dateOfBirth: '',
    address: '',
    password: '',
    confirmPassword: '',
    bankId: '',
    branchId: '',
    terms: false,
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (roleParam === 'admin' || roleParam === 'manager') {
      navigate('/register', { replace: true })
    }
  }, [roleParam, navigate])

  useEffect(() => {
    void fetchBanks()
      .then((rows) => {
        setBanks(rows)
        setForm((prev) => ({ ...prev, bankId: prev.bankId || rows[0]?.id || '' }))
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load banks.'))
  }, [])

  useEffect(() => {
    if (!form.bankId) {
      setBranches([])
      return
    }
    void fetchBranches(form.bankId)
      .then((rows) => {
        setBranches(rows)
        setForm((prev) => ({
          ...prev,
          branchId: rows.some((b) => b.id === prev.branchId) ? prev.branchId : rows[0]?.id || '',
        }))
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load branches.'))
  }, [form.bankId])

  const bankBranches = useMemo(() => branches, [branches])
  const activeBanks = banks

  const selectedBranchId = form.branchId || bankBranches[0]?.id || ''

  const update = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.mobile.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (!form.dateOfBirth || !form.address.trim()) {
      setError('Please complete all required fields including date of birth and address.')
      return
    }

    if (!form.bankId || !selectedBranchId) {
      setError('Please complete all required fields including bank selection.')
      return
    }

    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password do not match.')
      return
    }

    if (!form.terms) {
      setError('Please accept the terms and conditions.')
      return
    }

    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        dateOfBirth: form.dateOfBirth,
        address: form.address.trim(),
        password: form.password,
        bankId: form.bankId,
        branchId: selectedBranchId,
        role: 'customer',
      })
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <section className="cbms-reveal mx-auto w-full max-w-xl rounded-xl border border-light-outline-variant bg-white p-8 text-center shadow-[0_20px_50px_rgba(15,104,102,0.12)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-light-secondary-container text-forest-green">
          ✓
        </div>
        <h1 className="font-headline text-2xl font-bold text-light-on-surface">
          Account created successfully
        </h1>
        <p className="mt-3 text-sm text-light-on-surface-variant">{COPY.successDetail}</p>
        <button
          type="button"
          onClick={() => navigate(getHomeForRole('customer'))}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-sm bg-electric-lime px-5 text-sm leading-none font-semibold text-light-primary transition hover:-translate-y-0.5 hover:bg-leaf-green"
        >
          {COPY.continueLabel}
        </button>
      </section>
    )
  }

  return (
    <section className="cbms-reveal mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-xl border border-light-outline-variant bg-white shadow-[0_20px_50px_rgba(15,104,102,0.12)] md:grid-cols-12 md:max-h-[calc(100vh-7.5rem)]">
      <div className="flex bg-light-secondary-container p-4 md:col-span-5 md:min-h-0 md:p-5">
        <div className="h-full min-h-[240px] w-full overflow-hidden rounded-lg md:min-h-[420px]">
          <img
            src={authSideImage}
            alt="3D character sitting in a charcoal armchair working on a laptop"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-5 sm:gap-5 sm:p-7 md:col-span-7">
        <header className="flex shrink-0 flex-col gap-1 text-left">
          <h1 className="font-headline text-[24px] leading-tight font-semibold text-light-on-surface sm:text-[32px]">
            {COPY.title}
          </h1>
          <p className="max-w-xl text-[14px] leading-[21px] text-pretty text-light-on-surface-variant">
            {COPY.subtitle}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Full Name
            </span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Email
            </span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Mobile Number
            </span>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => update('mobile', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Date of Birth
            </span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => update('dateOfBirth', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Participating Bank
            </span>
            <select
              value={form.bankId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bankId: e.target.value, branchId: '' }))
              }
              className={fieldClassName}
            >
              {activeBanks.map((bank) => (
                <option key={bank.id} value={bank.id}>
                  {bank.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Preferred Branch
            </span>
            <select
              value={selectedBranchId}
              onChange={(e) => update('branchId', e.target.value)}
              className={fieldClassName}
            >
              {bankBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[14px] sm:col-span-2">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Address
            </span>
            <textarea
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              rows={2}
              className={`${fieldClassName} min-h-[2.75rem] resize-none`}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Password
            </span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[14px]">
            <span className="flex items-center gap-1 font-medium text-light-on-surface">
              <span className="text-deep-teal" aria-hidden="true">
                *
              </span>
              Confirm Password
            </span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => update('confirmPassword', e.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex items-start gap-2 text-sm text-light-on-surface-variant sm:col-span-2">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={(e) => update('terms', e.target.checked)}
              className="mt-1 accent-deep-teal"
            />
            I agree to the CBMS demonstration terms and privacy notice.
          </label>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center justify-center rounded-sm bg-electric-lime px-4 text-[15px] leading-none font-semibold text-light-primary shadow-[0_10px_24px_rgba(182,240,34,0.28)] transition hover:-translate-y-0.5 hover:bg-leaf-green disabled:opacity-60 sm:col-span-2"
          >
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <p className="shrink-0 text-left text-sm text-light-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-deep-teal transition hover:text-forest-green">
            Login
          </Link>
        </p>
      </div>
    </section>
  )
}

import type { Types } from 'mongoose'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { Account } from '../models/Account.js'
import { Bank } from '../models/Bank.js'
import { Branch } from '../models/Branch.js'
import { Customer } from '../models/Customer.js'
import { Loan } from '../models/Loan.js'
import { Settings } from '../models/Settings.js'
import { User } from '../models/User.js'
import { generateAccountNumber, maskAccountNumber, toPaise } from '../utils/money.js'
import { hashPassword } from '../utils/password.js'

async function ensureBank(input: {
  code: string
  name: string
  contactEmail: string
  contactPhone: string
}) {
  return (
    (await Bank.findOne({ code: input.code })) ??
    (await Bank.create({ ...input, status: 'Active' }))
  )
}

async function ensureBranch(input: {
  bankId: Types.ObjectId
  code: string
  name: string
  city: string
}) {
  return (
    (await Branch.findOne({ bankId: input.bankId, code: input.code })) ??
    (await Branch.create({ ...input, status: 'Active' }))
  )
}

async function removeSeededUsers(emails: string[]) {
  const users = await User.find({ email: { $in: emails } })
  for (const user of users) {
    if (user.customerId) {
      await Account.deleteMany({ customerId: user.customerId })
      await Loan.deleteMany({ customerId: user.customerId })
      await Customer.deleteOne({ _id: user.customerId })
    }
    await User.deleteOne({ _id: user._id })
    console.info(`[seed] Removed retired user ${user.email}`)
  }
}

async function ensureManager(input: {
  name: string
  email: string
  password: string
  bankId: Types.ObjectId
  branchId: Types.ObjectId
  previousEmails?: string[]
}) {
  let user =
    (await User.findOne({ email: input.email })) ??
    (input.previousEmails?.length
      ? await User.findOne({ email: { $in: input.previousEmails } })
      : null)

  const passwordHash = await hashPassword(input.password)
  if (!user) {
    user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'manager',
      status: 'Active',
      bankId: input.bankId,
      branchId: input.branchId,
    })
    console.info(`[seed] Created manager ${input.email} / ${input.password}`)
  } else {
    user.name = input.name
    user.email = input.email
    user.passwordHash = passwordHash
    user.bankId = input.bankId
    user.branchId = input.branchId
    user.role = 'manager'
    user.status = 'Active'
    await user.save()
    console.info(`[seed] Updated manager ${input.email} / ${input.password}`)
  }
  return user
}

async function ensureCustomer(opts: {
  email: string
  name: string
  password: string
  bankId: Types.ObjectId
  branchId: Types.ObjectId
  openingRupees: number
  previousEmails?: string[]
}) {
  let user =
    (await User.findOne({ email: opts.email })) ??
    (opts.previousEmails?.length
      ? await User.findOne({ email: { $in: opts.previousEmails } })
      : null)

  const passwordHash = await hashPassword(opts.password)
  if (!user) {
    user = await User.create({
      name: opts.name,
      email: opts.email,
      passwordHash,
      role: 'customer',
      status: 'Active',
      bankId: opts.bankId,
      branchId: opts.branchId,
    })
    console.info(`[seed] Created customer ${opts.email} / ${opts.password}`)
  } else {
    user.name = opts.name
    user.email = opts.email
    user.passwordHash = passwordHash
    user.role = 'customer'
    user.status = 'Active'
    user.bankId = opts.bankId
    user.branchId = opts.branchId
    await user.save()
    console.info(`[seed] Updated customer ${opts.email} / ${opts.password}`)
  }

  let customer = await Customer.findOne({ userId: user._id })
  if (!customer) {
    customer = await Customer.create({
      userId: user._id,
      bankId: opts.bankId,
      branchId: opts.branchId,
      fullName: opts.name,
      email: opts.email,
      kycStatus: 'Approved',
    })
  } else {
    customer.fullName = opts.name
    customer.email = opts.email
    customer.bankId = opts.bankId
    customer.branchId = opts.branchId
    customer.kycStatus = 'Approved'
    await customer.save()
  }

  user.customerId = customer._id
  await user.save()

  const bankDoc = await Bank.findById(opts.bankId)
  const products: Array<{ type: 'Savings' | 'Current' | 'Salary'; balance: number }> = [
    { type: 'Savings', balance: opts.openingRupees },
    { type: 'Current', balance: Math.round(opts.openingRupees * 0.45) },
    { type: 'Salary', balance: Math.round(opts.openingRupees * 0.3) },
  ]

  const accounts = []
  for (const product of products) {
    let account = await Account.findOne({
      customerId: customer._id,
      type: product.type,
      status: { $ne: 'Closed' },
    })
    if (!account) {
      const accountNumber = generateAccountNumber(bankDoc?.code ?? 'CBMS')
      account = await Account.create({
        accountNumber,
        maskedNumber: maskAccountNumber(accountNumber),
        customerId: customer._id,
        bankId: opts.bankId,
        branchId: opts.branchId,
        type: product.type,
        balancePaise: toPaise(product.balance),
        status: 'Active',
      })
    }
    accounts.push(account)
  }

  return { user, customer, accounts, account: accounts[0] }
}

async function seed() {
  await connectDatabase()

  await Settings.findOneAndUpdate(
    { key: 'platform' },
    {
      $setOnInsert: {
        key: 'platform',
        platformName: 'NovaBank CBMS',
        supportEmail: 'support@novabank.com',
        maxTransferLimitPaise: toPaise(200000),
        dailyTransferLimitPaise: toPaise(500000),
        highValueTransferThresholdPaise: toPaise(50000),
        loanApprovalLimitPaise: toPaise(2500000),
        requireMfaForAdmin: false,
        allowPublicRegistration: true,
      },
    },
    { upsert: true, new: true },
  )

  let admin = await User.findOne({ email: 'admin@novabank.com' })
  if (!admin) {
    admin = await User.create({
      name: 'System Admin',
      email: 'admin@novabank.com',
      passwordHash: await hashPassword('Admin@123'),
      role: 'admin',
      status: 'Active',
    })
    console.info('[seed] Created system admin admin@novabank.com / Admin@123')
  } else {
    console.info('[seed] System admin already exists')
  }

  const bank1 = await ensureBank({
    code: 'HTB',
    name: 'Horizon Trust Bank',
    contactEmail: 'ops@horizontrust.demo',
    contactPhone: '+91-20-0000-0001',
  })
  const bank2 = await ensureBank({
    code: 'ACB',
    name: 'Aether Cooperative Bank',
    contactEmail: 'ops@aether.demo',
    contactPhone: '+91-80-0000-0002',
  })
  const bank3 = await ensureBank({
    code: 'MNB',
    name: 'Meridian National Bank',
    contactEmail: 'ops@meridian.demo',
    contactPhone: '+91-22-0000-0003',
  })

  const branch1 = await ensureBranch({
    bankId: bank1._id,
    code: 'PUNE-CAMP',
    name: 'Pune Camp',
    city: 'Pune',
  })
  const branch2 = await ensureBranch({
    bankId: bank2._id,
    code: 'BLR-MG',
    name: 'Bengaluru MG Road',
    city: 'Bengaluru',
  })
  const branch3 = await ensureBranch({
    bankId: bank3._id,
    code: 'MUM-BKC',
    name: 'Mumbai BKC',
    city: 'Mumbai',
  })

  // Remove retired demo manager / customer from earlier seeds (and related records).
  await removeSeededUsers([
    'manager.meridian@novabank.com',
    'manager.mnb@novabank.com',
    'vikram.rao@novabank.com',
    'customer3@novabank.com',
  ])

  await ensureManager({
    name: 'Priya Nair',
    email: 'manager.horizon@novabank.com',
    password: 'HorizonTrust@123',
    bankId: bank1._id,
    branchId: branch1._id,
    previousEmails: ['manager@novabank.com'],
  })
  await ensureManager({
    name: 'Imran Khan',
    email: 'manager.aether@novabank.com',
    password: 'AetherCoop@123',
    bankId: bank2._id,
    branchId: branch2._id,
    previousEmails: ['manager.acb@novabank.com'],
  })

  const c1 = await ensureCustomer({
    email: 'rahul.sharma@novabank.com',
    name: 'Rahul Sharma',
    password: 'Rahul@123',
    bankId: bank1._id,
    branchId: branch1._id,
    openingRupees: 100000,
    previousEmails: ['customer@novabank.com'],
  })
  const c2 = await ensureCustomer({
    email: 'anita.desai@novabank.com',
    name: 'Anita Desai',
    password: 'Anita@123',
    bankId: bank2._id,
    branchId: branch2._id,
    openingRupees: 75000,
    previousEmails: ['customer2@novabank.com'],
  })

  async function ensurePendingLoan(input: {
    customer: { _id: Types.ObjectId; fullName: string; bankId: Types.ObjectId; branchId: Types.ObjectId }
    category: 'Personal Loan' | 'Home Loan' | 'Education Loan' | 'Vehicle Loan'
    amountRupees: number
    interestRate: number
  }) {
    const existing = await Loan.findOne({
      customerId: input.customer._id,
      status: { $in: ['Submitted', 'Under Review', 'Pending Documents'] },
    })
    if (existing) return existing
    const amountPaise = toPaise(input.amountRupees)
    return Loan.create({
      customerId: input.customer._id,
      bankId: input.customer.bankId,
      branchId: input.customer.branchId,
      applicantName: input.customer.fullName,
      category: input.category,
      amountPaise,
      interestRate: input.interestRate,
      status: 'Submitted',
      // Outstanding + live EMI schedule start only after approval.
      outstandingPaise: 0,
      emiPaise: Math.round(amountPaise / 36),
      emisPaid: 0,
    })
  }

  await ensurePendingLoan({
    customer: c1.customer,
    category: 'Personal Loan',
    amountRupees: 150000,
    interestRate: 12.5,
  })
  await ensurePendingLoan({
    customer: c2.customer,
    category: 'Home Loan',
    amountRupees: 800000,
    interestRate: 8.4,
  })

  console.info('[seed] Done')
  console.info('--- Credentials ---')
  console.info('Admin: admin@novabank.com / Admin@123')
  console.info(`Manager (${bank1.name}): manager.horizon@novabank.com / HorizonTrust@123`)
  console.info(`Manager (${bank2.name}): manager.aether@novabank.com / AetherCoop@123`)
  console.info(
    `Customer CUS-RAHUL (${bank1.name}): rahul.sharma@novabank.com / Rahul@123 · ${c1.accounts.length} accounts`,
  )
  console.info(
    `Customer CUS-ANITA (${bank2.name}): anita.desai@novabank.com / Anita@123 · ${c2.accounts.length} accounts`,
  )
  console.info(
    `Bank retained without seeded manager/customer: ${bank3.name} / ${branch3.name}`,
  )

  await disconnectDatabase()
}

seed().catch(async (err) => {
  console.error('[seed] Failed:', err)
  try {
    await disconnectDatabase()
  } catch {
    // ignore
  }
  process.exit(1)
})

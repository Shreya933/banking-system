import type {
  AccountRecord,
  CounterSlip,
  DayCashSession,
  TransactionRecord,
} from '@/types'
import { formatCurrencyINR } from '@/utils/format'

export function downloadTransactionsCsv(
  rows: TransactionRecord[],
  filename = 'statement.csv',
) {
  const header = ['Txn ID', 'Date', 'Type', 'Description', 'Source', 'Destination', 'Amount', 'Status']
  const lines = rows.map((row) =>
    [
      row.id,
      row.date,
      row.type,
      row.description ?? '',
      row.sourceAccount,
      row.destinationAccount,
      row.amount,
      row.status,
    ]
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(','),
  )
  const blob = new Blob([[header.join(','), ...lines].join('\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadTransactionReceipt(
  txn: TransactionRecord,
  extras?: { bankName?: string; customerName?: string },
) {
  const body = [
    'TRANSACTION RECEIPT',
    '================================',
    `Bank: ${extras?.bankName ?? txn.bankName}`,
    extras?.customerName ? `Customer: ${extras.customerName}` : null,
    `Txn ID: ${txn.id}`,
    `Reference / UTR: ${txn.id}-UTR`,
    `Date: ${txn.date}`,
    `Type: ${txn.type}`,
    `Description: ${txn.description ?? '—'}`,
    `From: ${txn.sourceAccount}`,
    `To: ${txn.destinationAccount}`,
    `Amount: ${formatCurrencyINR(txn.amount)}`,
    `Status: ${txn.status}`,
    `Account ID: ${txn.accountId}`,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    '================================',
    'This is a system-generated receipt for your records.',
  ]
    .filter(Boolean)
    .join('\n')

  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `receipt-${txn.id}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadCounterSlip(slip: CounterSlip, branchName?: string) {
  const branchLabel =
    slip.branchName ||
    branchName ||
    slip.branchId
  const branchLine = slip.branchCode ? `${branchLabel} (${slip.branchCode})` : branchLabel
  const body = [
    '================================',
    '     BRANCH COUNTER SLIP',
    '================================',
    `Bank          : ${slip.bankName ?? slip.bankId}`,
    `Branch        : ${branchLine}`,
    `Slip ID       : ${slip.id}`,
    `Transaction ID: ${slip.txnId}`,
    `Date / Time   : ${slip.createdAt}`,
    '--------------------------------',
    `Type          : ${slip.type}`,
    `Amount        : ${formatCurrencyINR(slip.amount)}`,
    `Customer      : ${slip.customerName}`,
    `Customer ID   : ${slip.customerId}`,
    `Account       : ${slip.accountMasked}${slip.accountType ? ` (${slip.accountType})` : ''}`,
    `Account ID    : ${slip.accountId}`,
    slip.balanceAfter != null
      ? `Balance after : ${formatCurrencyINR(slip.balanceAfter)}`
      : null,
    '--------------------------------',
    `Posted by     : ${slip.tellerName}`,
    `Remarks       : ${slip.remarks?.trim() ? slip.remarks : '—'}`,
    '================================',
    'Customer copy · system generated',
    'Please retain this slip for your records.',
  ]
    .filter((line) => line !== null)
    .join('\n')

  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `slip-${slip.id}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadDayEndReport(payload: {
  bankName: string
  branchName: string
  managerName: string
  session: DayCashSession
  slips: CounterSlip[]
  staffCount: number
  customerCount: number
  pendingKyc: number
  openTickets: number
}) {
  const { session, slips } = payload
  const expected =
    session.openingCash + session.counterDeposits - session.counterWithdrawals
  const body = [
    'BRANCH DAY-END REPORT',
    '================================',
    `Bank: ${payload.bankName}`,
    `Branch: ${payload.branchName}`,
    `Manager: ${payload.managerName}`,
    `Business date: ${session.date}`,
    `Cash session: ${session.id} (${session.status})`,
    '',
    'CASH POSITION',
    `Opening cash: ${formatCurrencyINR(session.openingCash)}`,
    `Counter deposits: ${formatCurrencyINR(session.counterDeposits)}`,
    `Counter withdrawals: ${formatCurrencyINR(session.counterWithdrawals)}`,
    `Expected closing: ${formatCurrencyINR(session.closingCash ?? expected)}`,
    session.closedAt ? `Closed at: ${session.closedAt} by ${session.closedBy}` : 'Status: Open',
    session.notes ? `Notes: ${session.notes}` : null,
    '',
    'BRANCH SNAPSHOT',
    `Staff: ${payload.staffCount}`,
    `Customers: ${payload.customerCount}`,
    `Pending KYC: ${payload.pendingKyc}`,
    `Open tickets: ${payload.openTickets}`,
    '',
    'COUNTER SLIPS',
    ...slips.map(
      (s) =>
        `${s.createdAt} | ${s.id} | ${s.type} | ${s.customerName} | ${s.accountMasked} | ${formatCurrencyINR(s.amount)} | ${s.txnId}`,
    ),
    slips.length === 0 ? '(No counter slips today)' : null,
    '',
    `Generated: ${new Date().toLocaleString('en-IN')}`,
  ]
    .filter((line) => line !== null)
    .join('\n')

  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `day-end-${session.branchId}-${session.date}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadAccountStatementText(
  account: AccountRecord,
  rows: TransactionRecord[],
) {
  downloadLedgerStatement({
    bankName: account.bankName,
    branchName: account.branch,
    accountLabel: `${account.maskedNumber} (${account.type})`,
    accountId: account.id,
    status: account.status,
    balance: account.balance,
    rows: rows.map((r) => ({
      id: r.id,
      date: r.date,
      type: r.type,
      description: r.description,
      amount: r.amount,
      status: r.status,
    })),
  })
}

/** Live-API account statement (My Accounts). */
export function downloadLedgerStatement(input: {
  bankName: string
  branchName?: string
  accountLabel: string
  accountId: string
  status: string
  balance: number
  rows: Array<{
    id: string
    date?: string
    type: string
    description?: string
    amount: number
    status: string
  }>
}) {
  const body = [
    'Account Statement',
    `Bank: ${input.bankName}`,
    input.branchName ? `Branch: ${input.branchName}` : null,
    `Account: ${input.accountLabel}`,
    `Status: ${input.status}`,
    `Balance: ${formatCurrencyINR(input.balance)}`,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    '',
    'Date | Txn | Description | Amount | Status',
    ...input.rows.map(
      (r) =>
        `${r.date ?? '—'} | ${r.id} | ${r.description ?? r.type} | ${formatCurrencyINR(r.amount)} | ${r.status}`,
    ),
  ]
    .filter(Boolean)
    .join('\n')

  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${input.accountId}-statement.txt`
  a.click()
  URL.revokeObjectURL(url)
}

/** Transfer success / pending slip (Transfers page). */
export function downloadTransferReceipt(input: {
  transferId: string
  amount: number
  status: string
  fromAccountId: string
  toAccountId: string
  bankName?: string
  customerName?: string
  remarks?: string
}) {
  const body = [
    'FUND TRANSFER RECEIPT',
    '================================',
    input.bankName ? `Bank: ${input.bankName}` : null,
    input.customerName ? `Customer: ${input.customerName}` : null,
    `Transfer ID: ${input.transferId}`,
    `From account: ${input.fromAccountId}`,
    `To account: ${input.toAccountId}`,
    `Amount: ${formatCurrencyINR(input.amount)}`,
    `Status: ${input.status}`,
    input.remarks ? `Remarks: ${input.remarks}` : null,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    '================================',
    'This is a system-generated transfer slip for your records.',
  ]
    .filter(Boolean)
    .join('\n')

  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `transfer-${input.transferId}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

/** Filtered transactions CSV export (Transactions page). */
export function downloadLedgerCsv(
  rows: Array<{
    id: string
    date?: string
    type: string
    description?: string
    amount: number
    status: string
  }>,
  filename = 'transactions.csv',
) {
  const header = ['Txn ID', 'Date', 'Type', 'Description', 'Amount', 'Status']
  const lines = rows.map((row) =>
    [row.id, row.date ?? '', row.type, row.description ?? '', row.amount, row.status]
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(','),
  )
  const blob = new Blob([[header.join(','), ...lines].join('\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

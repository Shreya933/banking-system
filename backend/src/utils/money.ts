/** Convert rupees (number) to integer paise. */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100)
}

/** Convert paise to rupees for API responses. */
export function toRupees(paise: number): number {
  return paise / 100
}

export function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, '')
  const last4 = digits.slice(-4).padStart(4, '0')
  return `XXXXXX${last4}`
}

export function generateAccountNumber(bankCode: string): string {
  const stamp = Date.now().toString().slice(-10)
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${bankCode.replace(/\W/g, '').slice(0, 4).toUpperCase()}${stamp}${rand}`
}

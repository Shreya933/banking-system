import type { TransferOtpChallenge } from '@/types'

const OTP_KEY = 'cbms_transfer_otp_challenges'

export interface PendingTransferChallenge {
  challengeId: string
  otp: string
  userId: string
  expiresAt: number
  attempts: number
  payload: {
    fromAccountId: string
    toAccountId?: string
    beneficiaryId?: string
    amount: number
    remarks?: string
    mode: 'own' | 'within' | 'other'
  }
  summary: string
}

function readAll(): PendingTransferChallenge[] {
  try {
    const raw = sessionStorage.getItem(OTP_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PendingTransferChallenge[]
    const now = Date.now()
    return parsed.filter((c) => c.expiresAt > now)
  } catch {
    return []
  }
}

function writeAll(items: PendingTransferChallenge[]) {
  sessionStorage.setItem(OTP_KEY, JSON.stringify(items))
}

function makeOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function createTransferChallenge(
  userId: string,
  payload: PendingTransferChallenge['payload'],
  summary: string,
): TransferOtpChallenge {
  const challengeId = `OTP${Date.now().toString(36).toUpperCase()}`
  const otp = makeOtp()
  const expiresAt = Date.now() + 5 * 60 * 1000
  const next: PendingTransferChallenge = {
    challengeId,
    otp,
    userId,
    expiresAt,
    attempts: 0,
    payload,
    summary,
  }
  const others = readAll().filter((c) => c.userId !== userId)
  writeAll([...others, next])
  return {
    challengeId,
    demoOtp: otp,
    expiresAt,
    summary,
    amount: payload.amount,
  }
}

export function consumeTransferChallenge(
  userId: string,
  challengeId: string,
  otp: string,
): { ok: true; payload: PendingTransferChallenge['payload'] } | { ok: false; message: string } {
  const all = readAll()
  const idx = all.findIndex((c) => c.challengeId === challengeId && c.userId === userId)
  if (idx < 0) return { ok: false, message: 'OTP challenge expired or not found. Request a new OTP.' }
  const challenge = all[idx]
  if (Date.now() > challenge.expiresAt) {
    all.splice(idx, 1)
    writeAll(all)
    return { ok: false, message: 'OTP expired. Request a new OTP.' }
  }
  if (challenge.otp !== otp.trim()) {
    challenge.attempts += 1
    if (challenge.attempts >= 3) {
      all.splice(idx, 1)
      writeAll(all)
      return { ok: false, message: 'Too many invalid OTP attempts. Start the transfer again.' }
    }
    writeAll(all)
    return { ok: false, message: `Invalid OTP. ${3 - challenge.attempts} attempt(s) left.` }
  }
  all.splice(idx, 1)
  writeAll(all)
  return { ok: true, payload: challenge.payload }
}

export function clearTransferChallenges(userId: string) {
  writeAll(readAll().filter((c) => c.userId !== userId))
}

import type { Types } from 'mongoose'
import { AuditLog } from '../models/AuditLog.js'

export async function writeAudit(input: {
  actorUserId?: Types.ObjectId | string
  actorEmail?: string
  action: string
  severity?: 'Info' | 'Warning' | 'Critical'
  bankId?: Types.ObjectId | string
  meta?: Record<string, unknown>
  ip?: string
}) {
  await AuditLog.create({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail ?? 'system',
    action: input.action,
    severity: input.severity ?? 'Info',
    bankId: input.bankId,
    meta: input.meta,
    ip: input.ip ?? '',
  })
}

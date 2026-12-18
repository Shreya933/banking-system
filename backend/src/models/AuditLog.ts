import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const auditLogSchema = new Schema(
  {
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    actorEmail: { type: String, default: 'system' },
    action: { type: String, required: true },
    severity: { type: String, enum: ['Info', 'Warning', 'Critical'], default: 'Info' },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank' },
    meta: { type: Schema.Types.Mixed },
    ip: { type: String, default: '' },
  },
  { timestamps: true },
)

auditLogSchema.index({ createdAt: -1 })

export type AuditLogDocument = InferSchemaType<typeof auditLogSchema> & { _id: Types.ObjectId }
export const AuditLog = model('AuditLog', auditLogSchema)

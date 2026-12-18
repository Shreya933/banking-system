import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const transferSchema = new Schema(
  {
    fromAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    toAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    fromBankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    toBankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    amountPaise: { type: Number, required: true, min: 1 },
    remarks: { type: String, default: '' },
    idempotencyKey: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['PendingOTP', 'PendingApproval', 'Success', 'Failed', 'Rejected', 'OnHold'],
      default: 'PendingOTP',
      index: true,
    },
    requiresApproval: { type: Boolean, default: false },
    otpHash: { type: String, select: false },
    otpExpiresAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true },
)

export type TransferDocument = InferSchemaType<typeof transferSchema> & { _id: Types.ObjectId }
export const Transfer = model('Transfer', transferSchema)

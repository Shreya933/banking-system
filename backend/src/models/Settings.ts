import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const settingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'platform' },
    platformName: { type: String, default: 'NovaBank CBMS' },
    supportEmail: { type: String, default: 'support@novabank.com' },
    /** Limits in paise */
    maxTransferLimitPaise: { type: Number, default: 200_000_00 },
    dailyTransferLimitPaise: { type: Number, default: 500_000_00 },
    highValueTransferThresholdPaise: { type: Number, default: 50_000_00 },
    loanApprovalLimitPaise: { type: Number, default: 2_500_000_00 },
    requireMfaForAdmin: { type: Boolean, default: false },
    allowPublicRegistration: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export type SettingsDocument = InferSchemaType<typeof settingsSchema> & { _id: Types.ObjectId }
export const Settings = model('Settings', settingsSchema)

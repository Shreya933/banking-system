import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const accountSchema = new Schema(
  {
    accountNumber: { type: String, required: true, unique: true, index: true },
    maskedNumber: { type: String, required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    type: {
      type: String,
      enum: ['Savings', 'Current', 'Salary'],
      default: 'Savings',
    },
    currency: { type: String, default: 'INR' },
    /** Balance stored in paise (integer) to avoid float errors. */
    balancePaise: { type: Number, required: true, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Active', 'Frozen', 'Closed'],
      default: 'Active',
      index: true,
    },
  },
  { timestamps: true },
)

export type AccountDocument = InferSchemaType<typeof accountSchema> & { _id: Types.ObjectId }
export const Account = model('Account', accountSchema)

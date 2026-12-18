import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const customerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    kycStatus: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Resubmission Required'],
      default: 'Pending',
      index: true,
    },
  },
  { timestamps: true },
)

export type CustomerDocument = InferSchemaType<typeof customerSchema> & { _id: Types.ObjectId }
export const Customer = model('Customer', customerSchema)

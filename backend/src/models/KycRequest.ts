import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const kycRequestSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    documentType: { type: String, default: 'Aadhaar/PAN' },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Resubmission Required'],
      default: 'Pending',
      index: true,
    },
    notes: { type: String, default: '' },
    decidedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    decidedAt: { type: Date },
  },
  { timestamps: true },
)

export type KycRequestDocument = InferSchemaType<typeof kycRequestSchema> & {
  _id: Types.ObjectId
}
export const KycRequest = model('KycRequest', kycRequestSchema)

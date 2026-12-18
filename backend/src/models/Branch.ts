import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const branchSchema = new Schema(
  {
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
)

branchSchema.index({ bankId: 1, code: 1 }, { unique: true })

export type BranchDocument = InferSchemaType<typeof branchSchema> & { _id: Types.ObjectId }
export const Branch = model('Branch', branchSchema)

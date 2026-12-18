import { Schema, model, type InferSchemaType } from 'mongoose'

const bankSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    contactPhone: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
)

export type BankDocument = InferSchemaType<typeof bankSchema> & { _id: Schema.Types.ObjectId }
export const Bank = model('Bank', bankSchema)

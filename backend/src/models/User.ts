import { Schema, model, type InferSchemaType, type Types } from 'mongoose'
import { USER_ROLES } from '../types/roles.js'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true, index: true },
    status: {
      type: String,
      enum: ['Active', 'Pending', 'Suspended', 'Inactive'],
      default: 'Pending',
      index: true,
    },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', index: true },
    phone: { type: String, default: '' },
    avatarUrl: { type: String },
  },
  { timestamps: true },
)

export type UserDocument = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId }
export const User = model('User', userSchema)

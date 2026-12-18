import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const transactionSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    transferId: { type: Schema.Types.ObjectId, ref: 'Transfer', index: true },
    type: {
      type: String,
      enum: ['Credit', 'Debit', 'TransferIn', 'TransferOut', 'Opening'],
      required: true,
    },
    /** Signed amount in paise: credit +, debit - */
    amountPaise: { type: Number, required: true },
    balanceAfterPaise: { type: Number, required: true },
    counterpartyAccountId: { type: Schema.Types.ObjectId, ref: 'Account' },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Success', 'Failed', 'Reversed'],
      default: 'Success',
      index: true,
    },
  },
  { timestamps: true },
)

transactionSchema.index({ accountId: 1, createdAt: -1 })

export type TransactionDocument = InferSchemaType<typeof transactionSchema> & {
  _id: Types.ObjectId
}
export const Transaction = model('Transaction', transactionSchema)

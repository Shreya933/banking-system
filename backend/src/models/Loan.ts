import { Schema, model, type InferSchemaType, type Types } from 'mongoose'

const loanSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    bankId: { type: Schema.Types.ObjectId, ref: 'Bank', required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    applicantName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Personal Loan', 'Home Loan', 'Education Loan', 'Vehicle Loan'],
      required: true,
    },
    amountPaise: { type: Number, required: true, min: 1 },
    interestRate: { type: Number, required: true, default: 10.5 },
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Pending Documents',
        'Approved',
        'Rejected',
        'Escalated',
        'Disbursed',
        'Active',
        'Closed',
      ],
      default: 'Submitted',
      index: true,
    },
    outstandingPaise: { type: Number, default: 0 },
    /** Estimated or scheduled monthly EMI in paise. Live schedule starts only after approval. */
    emiPaise: { type: Number, default: 0 },
    /** Set when the loan is approved — EMI schedule is active from this moment. */
    scheduleStartedAt: { type: Date },
    nextEmiDueAt: { type: Date },
    emisPaid: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '' },
    decidedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    decidedAt: { type: Date },
  },
  { timestamps: true },
)

export type LoanDocument = InferSchemaType<typeof loanSchema> & { _id: Types.ObjectId }
export const Loan = model('Loan', loanSchema)

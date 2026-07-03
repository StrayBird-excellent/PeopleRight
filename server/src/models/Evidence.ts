import mongoose, { Schema, Document, Types } from 'mongoose'

export type EvidenceCategory = 'payslip' | 'bank_record' | 'chat_record' | 'recording' | 'contract' | 'other'

export interface IEvidence extends Document {
  caseId: Types.ObjectId
  userId: Types.ObjectId
  category: EvidenceCategory
  originalName: string
  fileName: string
  mimeType: string
  size: number
  path: string
  createdAt: Date
  updatedAt: Date
}

const EvidenceSchema = new Schema<IEvidence>(
  {
    caseId: {
      type: Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['payslip', 'bank_record', 'chat_record', 'recording', 'contract', 'other'],
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

EvidenceSchema.index({ caseId: 1, category: 1 })
EvidenceSchema.index({ userId: 1 })

export default mongoose.model<IEvidence>('Evidence', EvidenceSchema)

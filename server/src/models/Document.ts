import mongoose, { Schema, Document, Types } from 'mongoose'

export type DocumentType = 'arbitration_application' | 'evidence_list'

export interface IDocument extends Document {
  caseId: Types.ObjectId
  userId: Types.ObjectId
  type: DocumentType
  content: string
  exportPath: string
  createdAt: Date
}

const DocumentSchema = new Schema<IDocument>(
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
    type: {
      type: String,
      enum: ['arbitration_application', 'evidence_list'],
      required: true,
    },
    content: {
      type: String,
      default: '',
    },
    exportPath: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
)

DocumentSchema.index({ caseId: 1 })
DocumentSchema.index({ userId: 1 })

export default mongoose.model<IDocument>('Document', DocumentSchema)

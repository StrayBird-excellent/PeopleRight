import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IBasicInfo {
  applicantName?: string
  applicantPhone?: string
  applicantIdCard?: string
  applicantAddress?: string
  respondentName?: string
  respondentAddress?: string
  respondentLegalPerson?: string
}

export interface IEmploymentInfo {
  startDate?: string
  endDate?: string
  position?: string
  monthlySalary?: number
  contractSigned?: boolean
  socialInsurance?: boolean
}

export interface IDisputeInfo {
  description?: string
  amount?: number
  date?: string
}

export interface IEvidenceInfo {
  hasContract?: boolean
  hasPayslip?: boolean
  hasAttendance?: boolean
  hasChatRecords?: boolean
  hasOther?: boolean
  otherDescription?: string
}

export interface ICompensationItem {
  category: string
  amount: number
  basis: string
  confidence: number
}

export interface IRisk {
  level: 'high' | 'medium' | 'low'
  description: string
  mitigation: string
}

export interface ILegalBasis {
  law: string
  article: string
  content: string
}

export interface IAssessmentResult {
  winProbability: number
  compensationItems: ICompensationItem[]
  totalCompensation: number
  risks: IRisk[]
  suggestions: string[]
  legalBasis: ILegalBasis[]
}

export type DisputeType = 'unpaid_wages' | 'illegal_termination' | 'no_contract' | 'work_injury' | 'overtime' | 'other'
export type CaseStatus = 'draft' | 'assessed' | 'in_progress' | 'completed' | 'deleted'

export interface ICase extends Document {
  userId: Types.ObjectId
  disputeType: DisputeType
  basicInfo: IBasicInfo
  employmentInfo: IEmploymentInfo
  disputeInfo: IDisputeInfo
  evidenceInfo: IEvidenceInfo
  assessmentResult: IAssessmentResult
  status: CaseStatus
  createdAt: Date
  updatedAt: Date
}

const CaseSchema = new Schema<ICase>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    disputeType: {
      type: String,
      enum: ['unpaid_wages', 'illegal_termination', 'no_contract', 'work_injury', 'overtime', 'other'],
      required: true,
    },
    basicInfo: {
      type: Schema.Types.Mixed,
      default: {},
    },
    employmentInfo: {
      type: Schema.Types.Mixed,
      default: {},
    },
    disputeInfo: {
      type: Schema.Types.Mixed,
      default: {},
    },
    evidenceInfo: {
      type: Schema.Types.Mixed,
      default: {},
    },
    assessmentResult: {
      type: Schema.Types.Mixed,
      default: null,
    },
    status: {
      type: String,
      enum: ['draft', 'assessed', 'in_progress', 'completed', 'deleted'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
  },
)

CaseSchema.index({ userId: 1, status: 1 })

export default mongoose.model<ICase>('Case', CaseSchema)

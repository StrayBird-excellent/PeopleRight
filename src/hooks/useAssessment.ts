import { create } from 'zustand'

interface AssessmentFormData {
  name: string
  idCard: string
  phone: string
  address: string
  companyName: string
  companyAddress: string
  position: string
  startDate: string
  endDate: string
  monthlySalary: string
  hasContract: boolean
  socialInsurance: boolean
  disputeType: string
  unpaidAmount: string
  terminationReason: string
  description: string
  hasPayslips: boolean
  hasBankRecords: boolean
  hasChatRecords: boolean
  hasRecordings: boolean
  hasWitnesses: boolean
}

interface AssessmentResult {
  riskLevel: 'high' | 'medium' | 'low'
  score: number
  analysis: string
  recommendations: string[]
}

interface AssessmentState {
  formData: AssessmentFormData
  currentStep: number
  loading: boolean
  result: AssessmentResult | null
  setFormData: (data: Partial<AssessmentFormData>) => void
  nextStep: () => void
  prevStep: () => void
  submitAssessment: () => Promise<void>
  resetAssessment: () => void
}

const initialFormData: AssessmentFormData = {
  name: '',
  idCard: '',
  phone: '',
  address: '',
  companyName: '',
  companyAddress: '',
  position: '',
  startDate: '',
  endDate: '',
  monthlySalary: '',
  hasContract: false,
  socialInsurance: false,
  disputeType: '',
  unpaidAmount: '',
  terminationReason: '',
  description: '',
  hasPayslips: false,
  hasBankRecords: false,
  hasChatRecords: false,
  hasRecordings: false,
  hasWitnesses: false,
}

export const useAssessment = create<AssessmentState>((set) => ({
  formData: { ...initialFormData },
  currentStep: 0,
  loading: false,
  result: null,

  setFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),

  nextStep: () =>
    set((state) => ({
      currentStep: Math.min(state.currentStep + 1, 3),
    })),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(state.currentStep - 1, 0),
    })),

  submitAssessment: async () => {
    set({ loading: true })
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      const mockResult: AssessmentResult = {
        riskLevel: 'medium',
        score: 65,
        analysis: '根据您提供的信息，您的案件具有一定的胜诉可能性...',
        recommendations: [
          '收集并整理劳动合同、工资流水等书面证据',
          '保存好微信聊天记录和录音证据',
          '建议先与公司协商，协商不成再申请劳动仲裁',
        ],
      }
      set({ result: mockResult, loading: false })
    } catch {
      set({ loading: false })
      throw new Error('评估提交失败，请稍后重试')
    }
  },

  resetAssessment: () =>
    set({
      formData: { ...initialFormData },
      currentStep: 0,
      result: null,
    }),
}))

import { useNavigate } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { useAssessment } from '@/hooks/useAssessment'
import { useAuth } from '@/hooks/useAuth'
import { apiPost } from '@/services/api'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import StepIndicator from '@/components/assessment/StepIndicator'
import AssessmentForm from '@/components/assessment/AssessmentForm'

const steps = ['个人信息', '用工情况', '争议事项', '证据情况']

export default function Assessment() {
  const navigate = useNavigate()
  const { formData, currentStep, submitAssessment, loading, resetAssessment } = useAssessment()
  const { token } = useAuth()

  const handleSubmit = async () => {
    const hasFormData = Object.values(formData).some((v) => v !== '' && v !== false)
    if (!hasFormData) {
      return
    }

    try {
      if (token) {
        const res = await apiPost<{
          success: boolean
          data: { caseId: string; assessmentResult: unknown }
        }>('/assessment', {
          disputeType: formData.disputeType || 'other',
          basicInfo: {
            applicantName: formData.name,
            applicantPhone: formData.phone,
            applicantIdCard: formData.idCard,
            applicantAddress: formData.address,
          },
          employmentInfo: {
            respondentName: formData.companyName,
            respondentAddress: formData.companyAddress,
            position: formData.position,
            startDate: formData.startDate,
            endDate: formData.endDate,
            monthlySalary: Number(formData.monthlySalary) || 0,
            contractSigned: formData.hasContract,
            socialInsurance: formData.socialInsurance,
          },
          disputeInfo: {
            description: formData.description,
            amount: Number(formData.unpaidAmount) || 0,
          },
          evidenceInfo: {
            hasPayslip: formData.hasPayslips,
            hasBankRecords: formData.hasBankRecords,
            hasChatRecords: formData.hasChatRecords,
            hasRecordings: formData.hasRecordings,
            hasWitnesses: formData.hasWitnesses,
          },
        })

        if (res.success && res.data.caseId) {
          navigate(`/assessment/${res.data.caseId}`)
          return
        }
      }

      await submitAssessment()
      navigate(`/assessment/guest`)
    } catch {
      await submitAssessment()
      navigate(`/assessment/guest`)
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h1 className="font-serif text-3xl font-bold text-navy">案件评估</h1>
          <p className="mt-2 text-navy/50">填写案件信息，AI 为您智能评估胜诉概率和赔偿金额</p>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="shrink-0 lg:w-64">
            <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-md shadow-navy/5">
              <StepIndicator steps={steps} currentStep={currentStep} />
              <div className="mt-8">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-navy/40 hover:text-red-500"
                  onClick={resetAssessment}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  重新开始
                </Button>
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1 rounded-2xl bg-white p-6 shadow-md shadow-navy/5 sm:p-8">
            <AssessmentForm />

            {currentStep === 3 && (
              <div className="mt-8 flex justify-end">
                <Button size="lg" onClick={handleSubmit} loading={loading}>
                  提交评估
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

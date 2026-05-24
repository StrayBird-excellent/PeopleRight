import { Router, type Response } from 'express'
import Case from '../models/Case.js'
import { createAssessmentChain } from '../services/ai.js'
import { optionalAuth, type AuthRequest } from '../middleware/auth.js'

const router = Router()

function generateFallbackAssessment(caseData: any) {
  const employmentInfo = caseData.employmentInfo || {}
  const evidenceInfo = caseData.evidenceInfo || {}
  const disputeInfo = caseData.disputeInfo || {}

  let probability = 50
  const factors: number[] = []

  if (employmentInfo.contractSigned || employmentInfo.hasContract) {
    factors.push(10)
  }
  if (evidenceInfo.hasBankRecords) {
    factors.push(15)
  }
  if (evidenceInfo.hasPayslip || evidenceInfo.hasPayslips) {
    factors.push(10)
  }
  if (evidenceInfo.hasChatRecords) {
    factors.push(8)
  }
  if (evidenceInfo.hasRecordings) {
    factors.push(12)
  }
  if (evidenceInfo.hasWitnesses) {
    factors.push(8)
  }
  if (employmentInfo.socialInsurance) {
    factors.push(5)
  }

  const factorSum = factors.reduce((a, b) => a + b, 0)
  probability = Math.min(95, Math.max(20, 40 + factorSum))

  const compensationItems: any[] = []
  const monthlySalary = Number(employmentInfo.monthlySalary) || 5000
  const amount = Number(disputeInfo.amount) || 0

  if (amount > 0) {
    compensationItems.push({
      category: '拖欠工资',
      amount: amount,
      basis: '根据申请人主张的拖欠金额计算',
      confidence: evidenceInfo.hasBankRecords ? 85 : 60,
    })
  }

  const startDate = employmentInfo.startDate
  if (startDate) {
    const years = Math.min(12, new Date().getFullYear() - new Date(startDate).getFullYear())
    if (years > 0) {
      compensationItems.push({
        category: '经济补偿金',
        amount: monthlySalary * years,
        basis: `根据《劳动合同法》第四十七条，工作${years}年补偿${years}个月工资`,
        confidence: 75,
      })
    }
  }

  if (caseData.disputeType === 'illegal_termination') {
    const years = startDate ? Math.min(12, new Date().getFullYear() - new Date(startDate).getFullYear()) : 2
    compensationItems.push({
      category: '违法解除赔偿金',
      amount: monthlySalary * years * 2,
      basis: '根据《劳动合同法》第八十七条，违法解除支付双倍经济补偿',
      confidence: evidenceInfo.hasChatRecords || evidenceInfo.hasRecordings ? 70 : 45,
    })
  }

  if (!employmentInfo.contractSigned && !employmentInfo.hasContract) {
    compensationItems.push({
      category: '未签劳动合同二倍工资',
      amount: monthlySalary * 11,
      basis: '根据《劳动合同法》第八十二条，未签合同需支付11个月双倍工资',
      confidence: evidenceInfo.hasBankRecords ? 80 : 50,
    })
  }

  const risks: any[] = []
  if (!employmentInfo.contractSigned && !employmentInfo.hasContract) {
    risks.push({
      level: 'medium' as const,
      description: '未签订书面劳动合同，劳动关系证明可能存在困难',
      mitigation: '请收集工资银行流水、工作证、同事证言、工作群聊记录等证据',
    })
  }
  if (!evidenceInfo.hasBankRecords && !evidenceInfo.hasPayslip && !evidenceInfo.hasPayslips) {
    risks.push({
      level: 'high' as const,
      description: '缺乏工资支付记录，工资标准可能难以证明',
      mitigation: '尽快前往银行打印工资流水，或收集工资条、转账记录',
    })
  }
  if (!evidenceInfo.hasChatRecords && !evidenceInfo.hasRecordings) {
    risks.push({
      level: 'low' as const,
      description: '争议事实的直接证据较少',
      mitigation: '尝试收集与用人单位沟通的聊天记录、邮件等书面证据',
    })
  }

  const totalCompensation = compensationItems.reduce((sum, item) => sum + item.amount, 0)

  return {
    winProbability: probability,
    compensationItems,
    totalCompensation,
    risks,
    suggestions: [
      '建议尽快收集和整理所有相关证据材料',
      '可以先与用人单位协商，协商不成再申请仲裁',
      '建议在仲裁时效内提起仲裁申请',
    ],
    legalBasis: [
      {
        law: '中华人民共和国劳动合同法',
        article: '第四十七条',
        content: '经济补偿按劳动者在本单位工作的年限，每满一年支付一个月工资的标准向劳动者支付。六个月以上不满一年的，按一年计算；不满六个月的，向劳动者支付半个月工资的经济补偿。',
      },
      {
        law: '中华人民共和国劳动合同法',
        article: '第八十七条',
        content: '用人单位违反本法规定解除或者终止劳动合同的，应当依照本法第四十七条规定的经济补偿标准的二倍向劳动者支付赔偿金。',
      },
      {
        law: '中华人民共和国劳动争议调解仲裁法',
        article: '第二十七条',
        content: '劳动争议申请仲裁的时效期间为一年。仲裁时效期间从当事人知道或者应当知道其权利被侵害之日起计算。',
      },
    ],
  }
}

router.post('/', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { disputeType, basicInfo, employmentInfo, disputeInfo, evidenceInfo } = req.body

    if (!disputeType) {
      res.status(400).json({ success: false, error: '纠纷类型不能为空' })
      return
    }

    const caseData = {
      disputeType,
      basicInfo: basicInfo || {},
      employmentInfo: employmentInfo || {},
      disputeInfo: disputeInfo || {},
      evidenceInfo: evidenceInfo || {},
    }

    let assessmentResult

    try {
      const chain = createAssessmentChain()

      const result = await chain.invoke({
        disputeType: caseData.disputeType,
        basicInfo: JSON.stringify(caseData.basicInfo, null, 2),
        employmentInfo: JSON.stringify(caseData.employmentInfo, null, 2),
        disputeInfo: JSON.stringify(caseData.disputeInfo, null, 2),
        evidenceInfo: JSON.stringify(caseData.evidenceInfo, null, 2),
      })

      const cleaned = result.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
      assessmentResult = JSON.parse(cleaned)
    } catch {
      assessmentResult = generateFallbackAssessment(caseData)
    }

    if (req.userId) {
      const newCase = new Case({
        userId: req.userId,
        disputeType: caseData.disputeType,
        basicInfo: caseData.basicInfo,
        employmentInfo: caseData.employmentInfo,
        disputeInfo: caseData.disputeInfo,
        evidenceInfo: caseData.evidenceInfo,
        assessmentResult,
        status: 'assessed',
      })

      const savedCase = await newCase.save()

      res.json({
        success: true,
        data: {
          caseId: savedCase._id,
          assessmentResult: savedCase.assessmentResult,
        },
      })
      return
    }

    res.json({
      success: true,
      data: {
        assessmentResult,
      },
    })
  } catch (error: any) {
    console.error('Assessment error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '案件评估失败',
    })
  }
})

export default router

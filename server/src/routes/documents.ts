import { Router, type Response } from 'express'
import { jsPDF } from 'jspdf'
import Case from '../models/Case.js'
import DocumentModel from '../models/Document.js'
import { createDocumentChain } from '../services/ai.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'

const router = Router()

const DISPUTE_TYPE_LABELS: Record<string, string> = {
  unpaid_wages: '拖欠工资',
  illegal_termination: '违法解除劳动合同',
  no_contract: '未签订劳动合同',
  work_injury: '工伤赔偿',
  overtime: '加班费争议',
  other: '其他劳动争议',
}

function generateApplicationFallback(caseDoc: any): string {
  const basicInfo = caseDoc.basicInfo || {}
  const employmentInfo = caseDoc.employmentInfo || {}
  const disputeInfo = caseDoc.disputeInfo || {}
  const assessment = caseDoc.assessmentResult || {}
  const disputeLabel = DISPUTE_TYPE_LABELS[caseDoc.disputeType] || '劳动争议'

  const applicantName = basicInfo.applicantName || basicInfo.name || ''
  const applicantIdCard = basicInfo.applicantIdCard || basicInfo.idCard || ''
  const applicantPhone = basicInfo.applicantPhone || basicInfo.phone || ''
  const applicantAddress = basicInfo.applicantAddress || basicInfo.address || ''
  const companyName = employmentInfo.respondentName || employmentInfo.companyName || ''
  const companyAddress = employmentInfo.respondentAddress || employmentInfo.companyAddress || ''
  const position = employmentInfo.position || ''
  const startDate = employmentInfo.startDate || ''
  const endDate = employmentInfo.endDate || '至今'
  const monthlySalary = employmentInfo.monthlySalary || 0
  const description = disputeInfo.description || ''

  const compItems = assessment.compensationItems || []
  const totalComp = assessment.totalCompensation || 0

  let compensationRequests = ''
  if (compItems.length > 0) {
    compensationRequests = compItems.map((item: any, i: number) =>
      `${i + 1}. 请求裁决被申请人支付${item.category}人民币${item.amount?.toLocaleString() || item.amount}元（计算依据：${item.basis || '相关法律规定'}）；`
    ).join('\n')
  } else {
    compensationRequests = [
      '1. 请求裁决被申请人支付拖欠工资人民币________元；',
      '2. 请求裁决被申请人支付经济补偿金/赔偿金人民币________元；',
      '3. 请求裁决被申请人补缴在职期间的社会保险；',
      '4. 请求裁决被申请人承担本案全部仲裁费用。',
    ].join('\n')
  }

  const legalBasis = assessment.legalBasis || []
  let legalRefs = ''
  if (legalBasis.length > 0) {
    legalRefs = legalBasis.map((ref: any) =>
      `《${ref.law}》第${ref.article}条：${ref.content}`
    ).join('\n')
  } else {
    legalRefs = [
      '《中华人民共和国劳动合同法》第四十七条：经济补偿按劳动者在本单位工作的年限，每满一年支付一个月工资的标准向劳动者支付。',
      '《中华人民共和国劳动合同法》第八十七条：用人单位违反本法规定解除或者终止劳动合同的，应当依照本法第四十七条规定的经济补偿标准的二倍向劳动者支付赔偿金。',
    ].join('\n')
  }

  return `劳动仲裁申请书

申请人基本信息：
姓名：${applicantName || '________'}
身份证号：${applicantIdCard || '________________'}
联系电话：${applicantPhone || '________________'}
通讯地址：${applicantAddress || '________________'}

被申请人信息：
单位名称：${companyName || '________________'}
单位地址：${companyAddress || '________________'}
入职岗位：${position || '________'}
入职日期：${startDate || '________年____月____日'}
离职日期：${endDate}
约定月工资：¥${Number(monthlySalary).toLocaleString()}

仲裁请求事项：
${compensationRequests}

事实与理由：

申请人于${startDate || '____年____月'}入职被申请人单位，担任${position || '________'}职务，约定月工资为¥${Number(monthlySalary).toLocaleString()}元。

在职期间，申请人认真履行工作职责。被申请人存在以下违法情形，严重侵害了申请人作为劳动者的合法权益：

一、关于${disputeLabel}的事实：
${description || '申请人在职期间，被申请人未能依法履行用人单位义务。'}

二、申请人已收集了包括工资流水、工作沟通记录等证据材料，能够证明与被申请人之间存在劳动关系以及被申请人的违法事实。

综上所述，被申请人的行为严重违反了《中华人民共和国劳动法》《中华人民共和国劳动合同法》等相关法律法规，侵犯了申请人的合法权益。现依据《中华人民共和国劳动争议调解仲裁法》的规定，特向贵仲裁委员会提出仲裁申请，恳请依法裁决，支持申请人的全部仲裁请求。

适用的主要法律依据：
${legalRefs}

此致

________劳动争议仲裁委员会

                                                          申请人：${applicantName || '________'}
                                                          ${new Date().getFullYear()}年${String(new Date().getMonth() + 1).padStart(2, '0')}月${String(new Date().getDate()).padStart(2, '0')}日

附件：
1. 本申请书副本________份；
2. 申请人身份证复印件；
3. 劳动合同复印件（如有）；
4. 工资银行流水；
5. 社保缴纳记录；
6. 与本案相关的其他证据材料。`
}

function generateEvidenceFallback(caseDoc: any): string {
  const basicInfo = caseDoc.basicInfo || {}
  const evidenceInfo = caseDoc.evidenceInfo || {}
  const evidenceItems: string[] = []

  evidenceItems.push('| 序号 | 证据名称 | 证据来源 | 数量 | 证明目的 |')
  evidenceItems.push('|------|----------|----------|------|----------|')
  evidenceItems.push('| 1 | 身份证复印件 | 申请人提供 | 1份 | 证明申请人主体资格 |')
  evidenceItems.push('| 2 | 户口本复印件 | 申请人提供 | 1份 | 证明申请人身份信息 |')

  if (evidenceInfo.contractSigned || evidenceInfo.hasContract) {
    evidenceItems.push('| 3 | 劳动合同 | 申请人提供 | 1份 | 证明双方存在劳动关系及约定事项 |')
  } else {
    evidenceItems.push('| 3 | 劳动合同 | 无 | - | 未能签订书面劳动合同 |')
  }

  if (evidenceInfo.hasBankRecords) {
    evidenceItems.push('| 4 | 工资银行流水 | 银行出具 | 1份 | 证明工资标准及实际发放情况 |')
  } else {
    evidenceItems.push('| 4 | 工资银行流水 | 银行出具 | 1份 | 证明工资标准及拖欠事实 |')
  }

  if (evidenceInfo.hasPayslip || evidenceInfo.hasPayslips) {
    evidenceItems.push('| 5 | 工资条 | 用人单位出具 | 若干份 | 证明工资构成及发放记录 |')
  }

  if (evidenceInfo.socialInsurance) {
    evidenceItems.push('| 6 | 社保缴纳记录 | 社保机构出具 | 1份 | 证明社保缴纳情况 |')
  } else {
    evidenceItems.push('| 6 | 社保缴纳记录 | 社保机构出具 | 1份 | 证明未依法缴纳社保的事实 |')
  }

  if (evidenceInfo.hasChatRecords) {
    evidenceItems.push('| 7 | 微信/钉钉聊天记录 | 申请人手机导出 | 若干页 | 证明与用人单位沟通情况 |')
  }

  if (evidenceInfo.hasRecordings) {
    evidenceItems.push('| 8 | 录音/录像证据 | 申请人录制 | 若干份 | 证明案件相关事实 |')
  }

  if (evidenceInfo.hasWitnesses) {
    evidenceItems.push('| 9 | 证人证言 | 证人提供 | 1份 | 证明案件相关事实 |')
  }

  const applicantName = basicInfo.applicantName || basicInfo.name || '________'

  return `劳动仲裁证据清单

案件当事人：${applicantName}

${evidenceItems.join('\n')}

以上证据共计${evidenceItems.length - 2}项，均真实有效，如有虚假，申请人愿承担相应法律责任。

                                                          提交人：${applicantName}
                                                          ${new Date().getFullYear()}年${String(new Date().getMonth() + 1).padStart(2, '0')}月${String(new Date().getDate()).padStart(2, '0')}日`
}

router.post('/generate', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { caseId, type } = req.body

    if (!caseId) {
      res.status(400).json({ success: false, error: '案件ID不能为空' })
      return
    }

    if (!type || !['arbitration_application', 'evidence_list'].includes(type)) {
      res.status(400).json({ success: false, error: '文书类型无效' })
      return
    }

    const caseDoc = await Case.findOne({
      _id: caseId,
      userId: req.userId,
      status: { $ne: 'deleted' },
    })

    if (!caseDoc) {
      res.status(404).json({ success: false, error: '案件不存在' })
      return
    }

    let content: string

    try {
      const chain = createDocumentChain(type)

      const caseJson = JSON.stringify({
        basicInfo: caseDoc.basicInfo,
        employmentInfo: caseDoc.employmentInfo,
        disputeInfo: caseDoc.disputeInfo,
      }, null, 2)

      const assessmentResultStr = caseDoc.assessmentResult
        ? JSON.stringify(caseDoc.assessmentResult, null, 2)
        : '暂无评估结果'

      content = await chain.invoke({
        caseId: caseDoc._id.toString(),
        disputeType: caseDoc.disputeType,
        assessmentResult: assessmentResultStr,
        evidenceInfo: JSON.stringify(caseDoc.evidenceInfo, null, 2),
        caseJson,
      })
    } catch {
      content = type === 'arbitration_application'
        ? generateApplicationFallback(caseDoc)
        : generateEvidenceFallback(caseDoc)
    }

    const document = new DocumentModel({
      caseId,
      userId: req.userId,
      type,
      content,
    })

    const savedDoc = await document.save()

    res.json({
      success: true,
      data: {
        _id: savedDoc._id,
        caseId: savedDoc.caseId,
        type: savedDoc.type,
        content: savedDoc.content,
        createdAt: savedDoc.createdAt,
      },
    })
  } catch (error: any) {
    console.error('Generate document error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '文书生成失败',
    })
  }
})

router.get('/export/:caseId', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { caseId } = req.params
    const format = (req.query.format as string) || 'pdf'

    const caseDoc = await Case.findOne({
      _id: caseId,
      userId: req.userId,
      status: { $ne: 'deleted' },
    })

    if (!caseDoc) {
      res.status(404).json({ success: false, error: '案件不存在' })
      return
    }

    const documents = await DocumentModel.find({
      caseId,
      userId: req.userId,
    }).sort({ createdAt: -1 })

    if (format === 'pdf') {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      let yOffset = 20
      const pageWidth = 170
      const lineHeight = 7

      doc.setFontSize(16)
      doc.text('劳动仲裁案件文书', 105, yOffset, { align: 'center' })
      yOffset += 12

      doc.setFontSize(12)
      doc.text(`案件编号：${caseDoc._id.toString()}`, 15, yOffset)
      yOffset += lineHeight + 2

      const disputeLabel = DISPUTE_TYPE_LABELS[caseDoc.disputeType] || caseDoc.disputeType
      doc.text(`纠纷类型：${disputeLabel}`, 15, yOffset)
      yOffset += lineHeight + 2
      doc.text(`案件状态：${caseDoc.status}`, 15, yOffset)
      yOffset += lineHeight + 2

      if (caseDoc.assessmentResult) {
        doc.text(`胜诉概率：${(caseDoc.assessmentResult as any).winProbability || 'N/A'}%`, 15, yOffset)
        yOffset += lineHeight + 2
        doc.text(`预估赔偿总额：¥${(caseDoc.assessmentResult as any).totalCompensation || 'N/A'}`, 15, yOffset)
        yOffset += lineHeight + 4
      }

      for (const document of documents) {
        if (yOffset > 260) {
          doc.addPage()
          yOffset = 20
        }

        const typeLabel = document.type === 'arbitration_application' ? '劳动仲裁申请书' : '证据清单'

        doc.setFontSize(13)
        doc.text(typeLabel, 15, yOffset)
        yOffset += lineHeight + 3

        doc.setFontSize(9)
        const lines = doc.splitTextToSize(document.content, pageWidth)
        for (const line of lines) {
          if (yOffset > 275) {
            doc.addPage()
            yOffset = 20
          }
          doc.text(line, 15, yOffset)
          yOffset += 4
        }
        yOffset += 8
      }

      const pdfBuffer = Buffer.from(doc.output('arraybuffer'))

      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename="case-${caseId}.pdf"`)
      res.send(pdfBuffer)
      return
    }

    res.json({
      success: true,
      data: {
        case: caseDoc,
        documents,
      },
    })
  } catch (error: any) {
    console.error('Export document error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '文书导出失败',
    })
  }
})

export default router

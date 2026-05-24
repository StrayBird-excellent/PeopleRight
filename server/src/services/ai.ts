import { ChatOpenAI } from '@langchain/openai'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { StringOutputParser } from '@langchain/core/output_parsers'
import { config } from '../config/index.js'

function createLLM(): ChatOpenAI {
  return new ChatOpenAI({
    modelName: 'deepseek-chat',
    temperature: 0.3,
    openAIApiKey: config.deepseekApiKey,
    configuration: {
      baseURL: config.deepseekBaseUrl,
    },
  })
}

const ASSESSMENT_SYSTEM_PROMPT = `你是一位资深的劳动法律专家和仲裁评估专家。你需要根据用户提供的劳动争议案件信息，进行专业的案件评估分析。

请严格按以下JSON格式输出评估结果，不要包含任何其他内容：

{{
  "winProbability": 数字(0-100，表示胜诉概率百分比),
  "compensationItems": [
    {{
      "category": "赔偿项目名称",
      "amount": 数字(预估金额，单位元),
      "basis": "计算依据说明",
      "confidence": 数字(0-100，该项目的置信度)
    }}
  ],
  "totalCompensation": 数字(赔偿总额，单位元),
  "risks": [
    {{
      "level": "high 或 medium 或 low",
      "description": "风险描述",
      "mitigation": "应对建议"
    }}
  ],
  "suggestions": ["建议1", "建议2"],
  "legalBasis": [
    {{
      "law": "法律名称",
      "article": "条款",
      "content": "条款内容摘要"
    }}
  ]
}}

评估时请综合考虑以下因素：
1. 劳动者提供的证据充分性
2. 用人单位行为的违法程度
3. 相关法律法规的适用性
4. 类似案例的裁判倾向`

const ASSESSMENT_USER_PROMPT = `请对以下劳动争议案件进行专业评估：

劳动纠纷类型：{disputeType}

基本信息：
{basicInfo}

就业信息：
{employmentInfo}

争议信息：
{disputeInfo}

证据信息：
{evidenceInfo}`

const ARBITRATION_APPLICATION_SYSTEM_PROMPT = `你是一位专业的劳动仲裁法律文书撰写专家。请根据用户提供的案件信息，生成一份标准格式的劳动仲裁申请书。

仲裁申请书必须包含以下部分，使用严格的格式：

劳动仲裁申请书

一、申请人信息
姓名：
性别：
出生日期：
身份证号码：
联系电话：
通讯地址：

二、被申请人信息
单位名称：
法定代表人：
单位地址：
联系电话：

三、仲裁请求
（列出具体请求事项及金额，逐条编号）

四、事实与理由
（详细陈述案件事实，引用相关法律条款）`

const ARBITRATION_APPLICATION_USER_PROMPT = `请根据以下案件信息，生成一份完整的劳动仲裁申请书：

案件ID：{caseId}
纠纷类型：{disputeType}
评估结果：{assessmentResult}

基本案件信息：
{caseJson}`

const EVIDENCE_LIST_SYSTEM_PROMPT = `你是一位专业的劳动仲裁法律文书撰写专家。请根据用户提供的案件信息，生成一份分类证据清单。

证据清单必须按以下格式组织：

劳动仲裁证据清单

| 序号 | 证据名称 | 证据来源 | 证据类型 | 数量 | 证明目的 |
|------|----------|----------|----------|------|----------|

请按以下分类组织证据：
1. 身份证明类
2. 劳动关系证明类（劳动合同、工资流水、社保记录等）
3. 争议事实证明类（加班记录、解除通知、聊天记录等）
4. 其他补充类`

const EVIDENCE_LIST_USER_PROMPT = `请根据以下案件信息，生成一份完整的证据清单：

案件ID：{caseId}
纠纷类型：{disputeType}
证据信息：{evidenceInfo}

基本案件信息：
{caseJson}`

export function createAssessmentChain() {
  const llm = createLLM()
  const outputParser = new StringOutputParser()

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', ASSESSMENT_SYSTEM_PROMPT],
    ['human', ASSESSMENT_USER_PROMPT],
  ])

  return prompt.pipe(llm).pipe(outputParser)
}

export function createArbitrationApplicationChain() {
  const llm = createLLM()
  const outputParser = new StringOutputParser()

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', ARBITRATION_APPLICATION_SYSTEM_PROMPT],
    ['human', ARBITRATION_APPLICATION_USER_PROMPT],
  ])

  return prompt.pipe(llm).pipe(outputParser)
}

export function createEvidenceListChain() {
  const llm = createLLM()
  const outputParser = new StringOutputParser()

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', EVIDENCE_LIST_SYSTEM_PROMPT],
    ['human', EVIDENCE_LIST_USER_PROMPT],
  ])

  return prompt.pipe(llm).pipe(outputParser)
}

export function createDocumentChain(type: 'arbitration_application' | 'evidence_list') {
  if (type === 'arbitration_application') {
    return createArbitrationApplicationChain()
  }
  return createEvidenceListChain()
}

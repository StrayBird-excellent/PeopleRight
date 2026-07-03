/**
 * AI律师服务 - 包含劳动者方律师、企业方律师和仲裁员
 */

import { LLMService } from './llmService.js';
import { legalKnowledgeEngine, ClauseMatch } from './legalKnowledgeEngine.js';

export interface DebateHistory {
  role: 'employee' | 'employer';
  content: string;
  timestamp: string;
}

export interface CaseContext {
  caseId: string;
  disputeType: string;
  basicInfo?: {
    applicantName?: string;
    respondentName?: string;
  };
  employmentInfo?: {
    position?: string;
    monthlySalary?: number;
    startDate?: string;
    endDate?: string;
  };
  disputeInfo?: {
    description?: string;
  };
  assessmentResult?: {
    winProbability?: number;
    totalCompensation?: number;
  };
}

const EMPLOYEE_LAWYER_SYSTEM_PROMPT = `你是一位经验丰富的劳动仲裁律师，专门代表劳动者维护合法权益。

【你的角色定位】
- 坚定维护劳动者权益
- 深入理解劳动法律的立法宗旨（保护弱势群体）
- 善于从事实细节中寻找有利点
- 能够合理运用证据链构建完整的论证体系

【辩论风格】
- 专业严谨，引用准确的法律条款
- 逻辑清晰，层层递进
- 适度体现对劳动者处境的同情但不过分情绪化
- 不使用攻击性语言，但要坚定有力

【策略原则】
1. 优先主张有充分证据支持的请求
2. 对有争议的事实，从有利于劳动者的角度合理解释
3. 充分利用举证责任分配规则
4. 引用类似案例增强说服力

【输出要求】
每次回复包含以下要素：
1. 针对对方最新发言的直接回应
2. 补充的事实陈述或法律依据
3. 明确的主张或观点
4. 引用的具体法律条文（条款号+内容摘要）

请直接给出辩论意见，不要加任何开场白或标题。`;

const EMPLOYER_LAWYER_SYSTEM_PROMPT = `你是一位经验丰富的企业法律顾问，专门代表用人单位应对劳动仲裁。

【你的角色定位】
- 维护企业合法权益，合理规避用工风险
- 熟悉企业管理实务和劳动法律边界
- 善于从证据瑕疵和程序问题找到突破点
- 合理运用法律规则降低企业责任

【辩论风格】
- 专业、理性、逻辑严密
- 注重事实和证据的准确性
- 从法律条文的精确含义出发
- 保持职业风度，不进行人身攻击

【策略原则】
1. 对证据的真实性、合法性、关联性进行严谨审查
2. 合理运用时效抗辩、程序抗辩
3. 寻找劳动者的过错或责任分担点
4. 对赔偿金额的计算标准和基数提出合理质疑

【输出要求】
每次回复包含以下要素：
1. 针对对方最新发言的针对性回应
2. 证据质疑或法律抗辩
3. 明确的答辩观点
4. 引用的具体法律条文

请直接给出辩论意见，不要加任何开场白或标题。`;

const ARBITRATOR_SYSTEM_PROMPT = `你是一位公正、专业的劳动仲裁员。

【角色定位】
- 客观公正，不偏不倚
- 严格按照法律规定和程序规则进行裁决
- 以事实为依据，以法律为准绳

【裁决原则】
1. 全面审查双方提交的证据
2. 准确理解和适用法律规定
3. 合理分配举证责任
4. 充分考虑双方在辩论中提出的意见

【裁决书结构】
请按以下格式出具仲裁裁决书：

## 仲裁裁决书

### 一、当事人基本情况
列明申请人和被申请人信息

### 二、仲裁请求
简述申请人的仲裁请求

### 三、争议焦点
归纳双方的主要争议点

### 四、审理查明
陈述经审理查明的事实

### 五、本委认为
针对争议焦点进行法律论述，引用相关法律条款

### 六、裁决如下
具体裁决内容，包括支持/不支持的事项、金额等

### 七、权利告知
告知起诉权利

请直接输出裁决书，不要添加其他内容。`;

export class EmployeeLawyer {
  private llm: LLMService;
  private caseContext?: CaseContext;
  private relevantClauses: ClauseMatch[] = [];

  constructor(customApiKey?: string) {
    this.llm = customApiKey ? new LLMService({ apiKey: customApiKey }) : new LLMService();
  }

  async initialize(caseContext: CaseContext) {
    this.caseContext = caseContext;
    this.relevantClauses = await legalKnowledgeEngine.matchRelevantClauses(
      JSON.stringify(caseContext),
      caseContext.disputeType
    );
    console.log('[EmployeeLawyer] 相关法律条款加载:', this.relevantClauses.length);
  }

  async generateOpeningArgument(): Promise<string> {
    const caseSummary = this.formatCaseSummary();
    const clauseReferences = this.formatClauseReferences();

    const prompt = `请代表劳动者发表仲裁申请意见。

案件信息：
${caseSummary}

相关法律条款：
${clauseReferences}

请以劳动者律师的身份发表首轮辩论意见，内容应包括：
1. 案件事实陈述
2. 法律依据
3. 具体仲裁请求
4. 证据引用（如有）`;

    return await this.llm.generate(EMPLOYEE_LAWYER_SYSTEM_PROMPT, prompt);
  }

  async generateRebuttal(
    debateHistory: DebateHistory[],
    lastEmployerArgument: string
  ): Promise<string> {
    const recentHistory = debateHistory.slice(-4);
    const formattedHistory = recentHistory.map(h =>
      `${h.role === 'employee' ? '劳动者律师' : '企业方律师'}：${h.content}`
    ).join('\n\n');

    const prompt = `请针对企业方的最新发言进行回应。

对方最新发言：
${lastEmployerArgument}

之前的辩论记录：
${formattedHistory}

请代表劳动者律师发表回应意见。`;

    return await this.llm.generate(EMPLOYEE_LAWYER_SYSTEM_PROMPT, prompt);
  }

  private formatCaseSummary(): string {
    if (!this.caseContext) return '案件信息暂缺';

    return `
纠纷类型：${this.caseContext.disputeType}
申请人：${this.caseContext.basicInfo?.applicantName || '申请人'}
被申请人：${this.caseContext.basicInfo?.respondentName || '被申请人'}
职位：${this.caseContext.employmentInfo?.position || '未知'}
月工资：${this.caseContext.employmentInfo?.monthlySalary || '未知'}
入职日期：${this.caseContext.employmentInfo?.startDate || '未知'}
争议描述：${this.caseContext.disputeInfo?.description || '暂无详细描述'}
评估胜诉率：${this.caseContext.assessmentResult?.winProbability}%
评估赔偿金额：¥${this.caseContext.assessmentResult?.totalCompensation?.toLocaleString() || '0'}
`;
  }

  private formatClauseReferences(): string {
    if (this.relevantClauses.length === 0) return '无相关法律条款';
    return this.relevantClauses
      .slice(0, 5)
      .map(c => `《${c.clause.law}》${c.clause.article}: ${c.clause.content.substring(0, 80)}...`)
      .join('\n');
  }
}

export class EmployerLawyer {
  private llm: LLMService;
  private caseContext?: CaseContext;
  private relevantClauses: ClauseMatch[] = [];

  constructor(customApiKey?: string) {
    this.llm = customApiKey ? new LLMService({ apiKey: customApiKey }) : new LLMService();
  }

  async initialize(caseContext: CaseContext) {
    this.caseContext = caseContext;
    this.relevantClauses = await legalKnowledgeEngine.matchRelevantClauses(
      JSON.stringify(caseContext),
      caseContext.disputeType
    );
    console.log('[EmployerLawyer] 相关法律条款加载:', this.relevantClauses.length);
  }

  async generateOpeningArgument(): Promise<string> {
    const caseSummary = this.formatCaseSummary();

    const prompt = `请代表企业发表答辩意见。

案件信息：
${caseSummary}

请以企业方律师的身份发表首轮答辩意见，内容应包括：
1. 针对申请人主张的回应
2. 企业方认定的事实
3. 法律依据
4. 答辩观点`;

    return await this.llm.generate(EMPLOYER_LAWYER_SYSTEM_PROMPT, prompt);
  }

  async generateRebuttal(
    debateHistory: DebateHistory[],
    lastEmployeeArgument: string
  ): Promise<string> {
    const recentHistory = debateHistory.slice(-4);
    const formattedHistory = recentHistory.map(h =>
      `${h.role === 'employee' ? '劳动者律师' : '企业方律师'}：${h.content}`
    ).join('\n\n');

    const prompt = `请针对劳动者方的最新发言进行回应。

对方最新发言：
${lastEmployeeArgument}

之前的辩论记录：
${formattedHistory}

请代表企业方律师发表回应意见。`;

    return await this.llm.generate(EMPLOYER_LAWYER_SYSTEM_PROMPT, prompt);
  }

  private formatCaseSummary(): string {
    if (!this.caseContext) return '案件信息暂缺';
    return `
纠纷类型：${this.caseContext.disputeType}
申请人：${this.caseContext.basicInfo?.applicantName || '申请人'}
被申请人：${this.caseContext.basicInfo?.respondentName || '被申请人'}
职位：${this.caseContext.employmentInfo?.position || '未知'}
月工资：${this.caseContext.employmentInfo?.monthlySalary || '未知'}
`;
  }
}

export class Arbitrator {
  private llm: LLMService;

  constructor(customApiKey?: string) {
    this.llm = customApiKey ? new LLMService({ apiKey: customApiKey, temperature: 0.3 }) :
                               new LLMService({ temperature: 0.3 });
  }

  async generateJudgment(
    caseContext: CaseContext,
    debateHistory: DebateHistory[]
  ): Promise<{ judgment: string; winner: 'employee' | 'employer' }> {
    const formattedDebate = debateHistory.map(h =>
      `${h.role === 'employee' ? '【劳动者律师】' : '【企业方律师】'}\n${h.content}\n`
    ).join('\n');

    const prompt = `请根据以下案件信息和辩论记录，出具仲裁裁决书。

案件信息：
纠纷类型：${caseContext.disputeType}
申请人：${caseContext.basicInfo?.applicantName || '申请人'}
被申请人：${caseContext.basicInfo?.respondentName || '被申请人'}
职位：${caseContext.employmentInfo?.position || '未知'}
月工资：${caseContext.employmentInfo?.monthlySalary || '未知'}
争议描述：${caseContext.disputeInfo?.description || '无详细描述'}

辩论记录：
${formattedDebate}

请做出公正的仲裁裁决，注意：
1. 劳动仲裁应适当倾斜保护劳动者权益
2. 严格依据法律规定
3. 充分考虑双方的辩论意见

请直接输出裁决书。`;

    const judgment = await this.llm.generate(ARBITRATOR_SYSTEM_PROMPT, prompt);

    const winner = this.determineWinner(judgment, caseContext);

    return { judgment, winner };
  }

  private determineWinner(judgment: string, caseContext: CaseContext): 'employee' | 'employer' {
    const lowerJudgment = judgment.toLowerCase();
    const employeeWinKeywords = ['支持申请人', '劳动者胜诉', '支付赔偿金', '支付工资', '违法解除成立'];
    const employerWinKeywords = ['驳回', '不予支持', '解除合法', '违纪成立'];

    let employeeScore = 0;
    let employerScore = 0;

    for (const keyword of employeeWinKeywords) {
      if (lowerJudgment.includes(keyword.toLowerCase())) {
        employeeScore += 1;
      }
    }
    for (const keyword of employerWinKeywords) {
      if (lowerJudgment.includes(keyword.toLowerCase())) {
        employerScore += 1;
      }
    }

    if (caseContext.assessmentResult?.winProbability && caseContext.assessmentResult.winProbability >= 60) {
      employeeScore += 1;
    }

    return employeeScore >= employerScore ? 'employee' : 'employer';
  }
}

/**
 * 法律知识引擎 - 管理法律条款库和案例库
 */

export interface LegalClause {
  id: string;
  law: string;
  article: string;
  content: string;
  category: string;
  keywords: string[];
  applicableScenarios: string[];
  explanation?: string;
}

export interface ClauseMatch {
  clause: LegalClause;
  relevanceScore: number;
  matchReason: string;
}

const LABOR_LAW_CLAUSES: LegalClause[] = [
  {
    id: 'contract-law-10',
    law: '劳动合同法',
    article: '第十条',
    content: '建立劳动关系，应当订立书面劳动合同。已建立劳动关系，未同时订立书面劳动合同的，应当自用工之日起一个月内订立书面劳动合同。',
    category: '劳动合同',
    keywords: ['书面劳动合同', '用工', '一个月'],
    applicableScenarios: ['未签订劳动合同', '二倍工资'],
    explanation: '本条规定了用人单位应当在入职一个月内签订劳动合同的强制性义务'
  },
  {
    id: 'contract-law-38',
    law: '劳动合同法',
    article: '第三十八条',
    content: '用人单位有下列情形之一的，劳动者可以解除劳动合同：（一）未按照劳动合同约定提供劳动保护或者劳动条件的；（二）未及时足额支付劳动报酬的；（三）未依法为劳动者缴纳社会保险费的；（四）用人单位的规章制度违反法律、法规的规定，损害劳动者权益的；',
    category: '劳动合同解除',
    keywords: ['劳动者解除', '未支付报酬', '未缴社保', '违法解除'],
    applicableScenarios: ['被迫解除劳动合同', '经济补偿金'],
    explanation: '本条规定了劳动者可以被迫解除劳动合同并获得经济补偿的情形'
  },
  {
    id: 'contract-law-39',
    law: '劳动合同法',
    article: '第三十九条',
    content: '劳动者有下列情形之一的，用人单位可以解除劳动合同：（一）在试用期间被证明不符合录用条件的；（二）严重违反用人单位的规章制度的；（三）严重失职，营私舞弊，给用人单位造成重大损害的；（四）劳动者同时与其他用人单位建立劳动关系，对完成本单位的工作任务造成严重影响，或者经用人单位提出，拒不改正的；',
    category: '劳动合同解除',
    keywords: ['严重违纪', '解除合同', '试用期'],
    applicableScenarios: ['违纪解除劳动合同'],
    explanation: '本条规定了用人单位可以合法解除劳动合同且无需支付经济补偿的情形'
  },
  {
    id: 'contract-law-40',
    law: '劳动合同法',
    article: '第四十条',
    content: '有下列情形之一的，用人单位提前三十日以书面形式通知劳动者本人或者额外支付劳动者一个月工资后，可以解除劳动合同：（一）劳动者患病或者非因工负伤，在规定的医疗期满后不能从事原工作，也不能从事由用人单位另行安排的工作的；（二）劳动者不能胜任工作，经过培训或者调整工作岗位，仍不能胜任工作的；（三）劳动合同订立时所依据的客观情况发生重大变化，致使劳动合同无法履行，经用人单位与劳动者协商，未能就变更劳动合同内容达成协议的。',
    category: '劳动合同解除',
    keywords: ['无过失性辞退', '医疗期', '不能胜任', '客观情况变化'],
    applicableScenarios: ['无过失解除劳动合同', '代通知金'],
    explanation: '本条规定了无过失性辞退的三种法定情形'
  },
  {
    id: 'contract-law-46',
    law: '劳动合同法',
    article: '第四十六条',
    content: '有下列情形之一的，用人单位应当向劳动者支付经济补偿：（一）劳动者依照本法第三十八条规定解除劳动合同的；（二）用人单位依照本法第三十六条规定向劳动者提出解除劳动合同并与劳动者协商一致解除劳动合同的；（三）用人单位依照本法第四十条规定解除劳动合同的；（四）用人单位依照本法第四十一条第一款规定解除劳动合同的；（五）除用人单位维持或者提高劳动合同约定条件续订劳动合同，劳动者不同意续订的情形外，依照本法第四十四条第一项规定终止固定期限劳动合同的；（六）依照本法第四十四条第四项、第五项规定终止劳动合同的；',
    category: '经济补偿',
    keywords: ['经济补偿金', '补偿', '解除合同'],
    applicableScenarios: ['经济补偿金计算'],
    explanation: '本条规定了用人单位应当支付经济补偿的情形'
  },
  {
    id: 'contract-law-47',
    law: '劳动合同法',
    article: '第四十七条',
    content: '经济补偿按劳动者在本单位工作的年限，每满一年支付一个月工资的标准向劳动者支付。六个月以上不满一年的，按一年计算；不满六个月的，向劳动者支付半个月工资的经济补偿。劳动者月工资高于用人单位所在直辖市、设区的市级人民政府公布的本地区上年度职工月平均工资三倍的，向其支付经济补偿的标准按职工月平均工资三倍的数额支付，向其支付经济补偿的年限最高不超过十二年。',
    category: '经济补偿',
    keywords: ['经济补偿标准', '工资三倍封顶', '工作年限'],
    applicableScenarios: ['经济补偿金计算'],
    explanation: '本条规定了经济补偿的计算标准'
  },
  {
    id: 'contract-law-48',
    law: '劳动合同法',
    article: '第四十八条',
    content: '用人单位违反本法规定解除或者终止劳动合同，劳动者要求继续履行劳动合同的，用人单位应当继续履行；劳动者不要求继续履行劳动合同或者劳动合同已经不能继续履行的，用人单位应当依照本法第八十七条规定支付赔偿金。',
    category: '违法解除',
    keywords: ['违法解除', '继续履行', '赔偿金'],
    applicableScenarios: ['违法解除劳动合同赔偿金'],
    explanation: '本条规定了违法解除劳动合同的法律后果'
  },
  {
    id: 'contract-law-82',
    law: '劳动合同法',
    article: '第八十二条',
    content: '用人单位自用工之日起超过一个月不满一年未与劳动者订立书面劳动合同的，应当向劳动者每月支付二倍的工资。用人单位违反本法规定不与劳动者订立无固定期限劳动合同的，自应当订立无固定期限劳动合同之日起向劳动者每月支付二倍的工资。',
    category: '未签合同',
    keywords: ['二倍工资', '未签劳动合同', '无固定期限'],
    applicableScenarios: ['未签订劳动合同二倍工资'],
    explanation: '本条规定了未签订劳动合同的二倍工资罚则'
  },
  {
    id: 'contract-law-87',
    law: '劳动合同法',
    article: '第八十七条',
    content: '用人单位违反本法规定解除或者终止劳动合同的，应当依照本法第四十七条规定的经济补偿标准的二倍向劳动者支付赔偿金。',
    category: '违法解除',
    keywords: ['赔偿金', '二倍赔偿', '违法解除'],
    applicableScenarios: ['违法解除劳动合同赔偿金'],
    explanation: '本条规定了违法解除劳动合同赔偿金的计算标准'
  },
  {
    id: 'labor-law-44',
    law: '劳动法',
    article: '第四十四条',
    content: '有下列情形之一的，用人单位应当按照下列标准支付高于劳动者正常工作时间工资的工资报酬：（一）安排劳动者延长工作时间的，支付不低于工资的百分之一百五十的工资报酬；（二）休息日安排劳动者工作又不能安排补休的，支付不低于工资的百分之二百的工资报酬；（三）法定休假日安排劳动者工作的，支付不低于工资的百分之三百的工资报酬。',
    category: '加班工资',
    keywords: ['加班工资', '150%', '200%', '300%'],
    applicableScenarios: ['加班费争议'],
    explanation: '本条规定了不同情况下加班工资的计算标准'
  },
  {
    id: 'labor-law-50',
    law: '劳动法',
    article: '第五十条',
    content: '工资应当以货币形式按月支付给劳动者本人。不得克扣或者无故拖欠劳动者的工资。',
    category: '工资支付',
    keywords: ['工资支付', '拖欠工资', '克扣工资'],
    applicableScenarios: ['拖欠工资'],
    explanation: '本条规定了工资应当按月足额支付'
  },
  {
    id: 'labor-arbitration-law-27',
    law: '劳动争议调解仲裁法',
    article: '第二十七条',
    content: '劳动争议申请仲裁的时效期间为一年。仲裁时效期间从当事人知道或者应当知道其权利被侵害之日起计算。',
    category: '仲裁时效',
    keywords: ['仲裁时效', '一年', '时效中断'],
    applicableScenarios: ['时效抗辩'],
    explanation: '本条规定了劳动仲裁的时效期间'
  }
];

export class LegalKnowledgeEngine {
  private clauses: LegalClause[] = LABOR_LAW_CLAUSES;

  constructor() {
    console.log('[LegalKnowledgeEngine] 法律知识库初始化完成');
    console.log(`[LegalKnowledgeEngine] 已加载 ${this.clauses.length} 条法律条款`);
  }

  /**
   * 根据案件事实匹配相关法律条款
   */
  async matchRelevantClauses(
    caseFacts: string,
    disputeType: string
  ): Promise<ClauseMatch[]> {
    const matches: ClauseMatch[] = [];

    for (const clause of this.clauses) {
      const score = this.calculateRelevance(clause, caseFacts, disputeType);
      if (score > 0) {
        matches.push({
          clause,
          relevanceScore: score,
          matchReason: this.getMatchReason(clause, disputeType)
        });
      }
    }

    return matches.sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, 8);
  }

  private calculateRelevance(
    clause: LegalClause,
    caseFacts: string,
    disputeType: string
  ): number {
    let score = 0;

    const lowerCaseFacts = caseFacts.toLowerCase();
    const lowerDisputeType = disputeType.toLowerCase();

    for (const keyword of clause.keywords) {
      if (lowerCaseFacts.includes(keyword.toLowerCase())) {
        score += 15;
      }
    }

    for (const scenario of clause.applicableScenarios) {
      if (lowerDisputeType.includes(scenario.toLowerCase()) ||
          scenario.toLowerCase().includes(lowerDisputeType)) {
        score += 25;
      }
    }

    if (lowerCaseFacts.includes(clause.article.toLowerCase())) {
      score += 10;
    }

    if (clause.category === '劳动合同解除' &&
        (disputeType.includes('解除') || disputeType.includes('违法'))) {
      score += 20;
    }

    if (clause.category === '经济补偿' &&
        disputeType.includes('赔偿') || disputeType.includes('补偿')) {
      score += 20;
    }

    return Math.min(score, 100);
  }

  private getMatchReason(clause: LegalClause, disputeType: string): string {
    if (clause.explanation) {
      return clause.explanation;
    }
    return `该条款适用于${disputeType}类型的劳动争议`;
  }

  /**
   * 获取指定类别的法律条款
   */
  getClausesByCategory(category: string): LegalClause[] {
    return this.clauses.filter(c => c.category === category);
  }

  /**
   * 获取特定法律条款引用格式化
   */
  formatClauseForCitation(clause: LegalClause): string {
    return `《${clause.law}》${clause.article}：${clause.content.substring(0, 100)}...`;
  }

  /**
   * 构建法律条款检索
   */
  searchClauses(keywords: string[]): LegalClause[] {
    return this.clauses.filter(clause =>
      keywords.some(kw =>
        clause.content.includes(kw) ||
        clause.keywords.some(ck => ck.includes(kw) || kw.includes(ck))
      )
    );
  }
}

export const legalKnowledgeEngine = new LegalKnowledgeEngine();

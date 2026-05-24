## 1. 架构设计

```mermaid
graph TB
    subgraph 前端层
        A["React 18 SPA"]
        B["React Router 路由"]
        C["TailwindCSS 样式"]
        D["Recharts 图表"]
    end
    
    subgraph 后端层
        E["Express API Server"]
        F["JWT 认证中间件"]
        G["LangChain.js Agent"]
        H["文书生成服务"]
    end
    
    subgraph 数据层
        I["MongoDB - 案件/用户/文书"]
        J["Redis - 会话/缓存"]
    end
    
    subgraph AI服务
        K["DeepSeek API"]
        L["向量知识库"]
    end
    
    A --> E
    B --> E
    E --> F
    F --> G
    F --> H
    E --> I
    E --> J
    G --> K
    G --> L
    H --> G
```

## 2. 技术描述

- **前端**：React 18 + Vite + TailwindCSS 3 + React Router 6
- **初始化工具**：Vite（React 模板）
- **状态管理**：React Context + useReducer
- **图表可视化**：Recharts（环形胜率图、时间轴）
- **HTTP 客户端**：Axios
- **后端**：Node.js + Express 4
- **数据库**：MongoDB（Mongoose ODM）
- **缓存**：Redis（会话管理 + AI 结果缓存）
- **AI 框架**：LangChain.js + DeepSeek API
- **认证**：JWT + bcrypt
- **文书导出**：jsPDF（PDF）+ docx（Word）

## 3. 路由定义

| 路由 | 页面 | 权限 |
|------|------|------|
| `/` | 首页 | 公开 |
| `/assessment` | 智能案件评估 | 公开 |
| `/assessment/:caseId` | 案件评估结果 | 登录 |
| `/documents/:caseId` | 文书生成与预览 | 登录 |
| `/process` | 流程导航 | 公开 |
| `/process/:caseId` | 带案件进度的流程导航 | 登录 |
| `/login` | 登录页 | 公开 |
| `/register` | 注册页 | 公开 |
| `/user/cases` | 用户中心 - 案件列表 | 登录 |
| `/user/cases/:caseId` | 用户中心 - 案件详情 | 登录 |
| `/user/profile` | 用户中心 - 个人信息 | 登录 |

## 4. API 定义

### 4.1 用户认证

```typescript
// POST /api/auth/register
interface RegisterRequest {
  phone: string;
  password: string;
  name: string;
}
interface RegisterResponse {
  success: boolean;
  token: string;
  user: { id: string; name: string; phone: string; }
}

// POST /api/auth/login
interface LoginRequest {
  phone: string;
  password: string;
}
interface LoginResponse {
  success: boolean;
  token: string;
  user: { id: string; name: string; phone: string; }
}
```

### 4.2 案件评估

```typescript
// POST /api/assessment
interface AssessmentRequest {
  basicInfo: {
    name: string;
    idCard: string;
    phone: string;
    address: string;
  };
  employmentInfo: {
    companyName: string;
    companyAddress: string;
    position: string;
    startDate: string;
    endDate?: string;
    monthlySalary: number;
    hasContract: boolean;
    socialInsurance: boolean;
  };
  disputeInfo: {
    disputeType: 'unpaid_wages' | 'illegal_termination' | 'no_contract' | 'work_injury' | 'overtime' | 'other';
    unpaidAmount?: number;
    terminationReason?: string;
    injuryDate?: string;
    injuryLevel?: string;
    overtimeHours?: number;
    description: string;
  };
  evidenceInfo: {
    hasContract: boolean;
    hasPayslips: boolean;
    hasBankRecords: boolean;
    hasChatRecords: boolean;
    hasRecordings: boolean;
    hasWitnesses: boolean;
    otherEvidence: string[];
  };
}

interface AssessmentResponse {
  success: boolean;
  assessmentId: string;
  result: {
    winProbability: number;
    compensationItems: CompensationItem[];
    totalCompensation: number;
    risks: RiskItem[];
    suggestions: string[];
    legalBasis: LegalReference[];
  };
}

interface CompensationItem {
  category: string;
  amount: number;
  basis: string;
  confidence: 'high' | 'medium' | 'low';
}

interface RiskItem {
  level: 'high' | 'medium' | 'low';
  description: string;
  mitigation: string;
}

interface LegalReference {
  law: string;
  article: string;
  content: string;
}
```

### 4.3 文书生成

```typescript
// POST /api/documents/generate
interface DocumentGenerateRequest {
  caseId: string;
  type: 'arbitration_application' | 'evidence_list' | 'all';
}

interface DocumentGenerateResponse {
  success: boolean;
  documents: {
    arbitrationApplication: {
      content: string;
      format: 'markdown';
    };
    evidenceList: {
      categories: EvidenceCategory[];
    };
  };
}

// GET /api/documents/export/:caseId?format=pdf|docx
// Response: binary file download
```

### 4.4 案件管理

```typescript
// GET /api/cases
interface CaseListResponse {
  cases: CaseSummary[];
  total: number;
  page: number;
}

interface CaseSummary {
  id: string;
  disputeType: string;
  companyName: string;
  winProbability: number;
  totalCompensation: number;
  status: 'draft' | 'assessed' | 'in_progress' | 'completed';
  createdAt: string;
}

// GET /api/cases/:caseId
interface CaseDetailResponse {
  case: CaseFull;
}
```

## 5. 服务端架构图

```mermaid
graph TB
    subgraph Controller层
        A["AuthController"]
        B["AssessmentController"]
        C["DocumentController"]
        D["CaseController"]
        E["ProcessController"]
    end
    
    subgraph Service层
        F["AuthService"]
        G["AssessmentService"]
        H["DocumentService"]
        I["CaseService"]
        J["AIService"]
    end
    
    subgraph Repository层
        K["UserRepository"]
        L["CaseRepository"]
        M["DocumentRepository"]
    end
    
    subgraph 外部服务
        N["DeepSeek API"]
        O["向量知识库"]
    end
    
    A --> F
    B --> G
    C --> H
    D --> I
    E --> I
    
    F --> K
    G --> J
    H --> J
    I --> L
    H --> M
    
    J --> N
    J --> O
    
    G --> L
    H --> L
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    User {
        ObjectId id PK
        string phone UK
        string passwordHash
        string name
        datetime createdAt
        datetime updatedAt
    }
    
    Case {
        ObjectId id PK
        ObjectId userId FK
        string disputeType
        object basicInfo
        object employmentInfo
        object disputeInfo
        object evidenceInfo
        object assessmentResult
        string status
        datetime createdAt
        datetime updatedAt
    }
    
    Document {
        ObjectId id PK
        ObjectId caseId FK
        ObjectId userId FK
        string type
        string content
        string exportPath
        datetime createdAt
    }
    
    AssessmentLog {
        ObjectId id PK
        ObjectId caseId FK
        string prompt
        string rawResponse
        object parsedResult
        number tokensUsed
        datetime createdAt
    }
    
    User ||--o{ Case : "创建"
    User ||--o{ Document : "拥有"
    Case ||--o{ Document : "关联"
    Case ||--o{ AssessmentLog : "记录"
```

### 6.2 数据定义（Mongoose Schema）

```javascript
// User Schema
const UserSchema = {
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

// Case Schema
const CaseSchema = {
  userId: { type: ObjectId, ref: 'User', required: true },
  disputeType: { type: String, enum: ['unpaid_wages', 'illegal_termination', 'no_contract', 'work_injury', 'overtime', 'other'], required: true },
  basicInfo: { type: Object, required: true },
  employmentInfo: { type: Object, required: true },
  disputeInfo: { type: Object, required: true },
  evidenceInfo: { type: Object, default: {} },
  assessmentResult: {
    winProbability: Number,
    compensationItems: Array,
    totalCompensation: Number,
    risks: Array,
    suggestions: Array,
    legalBasis: Array
  },
  status: { type: String, enum: ['draft', 'assessed', 'in_progress', 'completed'], default: 'draft' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

// Document Schema
const DocumentSchema = {
  caseId: { type: ObjectId, ref: 'Case', required: true },
  userId: { type: ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['arbitration_application', 'evidence_list'], required: true },
  content: { type: String },
  exportPath: { type: String },
  createdAt: { type: Date, default: Date.now }
};

// AssessmentLog Schema
const AssessmentLogSchema = {
  caseId: { type: ObjectId, ref: 'Case', required: true },
  prompt: { type: String },
  rawResponse: { type: String },
  parsedResult: { type: Object },
  tokensUsed: { type: Number },
  createdAt: { type: Date, default: Date.now }
};
```

## 7. 项目目录结构

```
peoplesValue/
├── client/                    # React 前端
│   ├── src/
│   │   ├── components/        # 通用组件
│   │   │   ├── layout/        # Header, Footer, Layout
│   │   │   ├── ui/            # Button, Card, Modal, Loading
│   │   │   └── assessment/    # 评估相关组件
│   │   ├── pages/             # 页面组件
│   │   │   ├── Home.tsx
│   │   │   ├── Assessment.tsx
│   │   │   ├── AssessmentResult.tsx
│   │   │   ├── Documents.tsx
│   │   │   ├── Process.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── UserCenter.tsx
│   │   ├── contexts/          # React Context
│   │   ├── hooks/             # 自定义 Hooks
│   │   ├── services/          # API 调用
│   │   ├── utils/             # 工具函数
│   │   ├── styles/            # 全局样式
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
├── server/                    # Express 后端
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── ai/                # LangChain 相关
│   │   │   ├── chains/
│   │   │   ├── prompts/
│   │   │   └── agents/
│   │   ├── utils/
│   │   ├── config/
│   │   └── app.ts
│   ├── package.json
│   └── tsconfig.json
├── .trae/
│   └── documents/
│       ├── PRD.md
│       └── TECH_DESIGN.md
└── package.json               # 根目录 workspace
```

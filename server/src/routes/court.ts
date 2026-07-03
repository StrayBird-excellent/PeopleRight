import { Router, type Request, type Response } from 'express';
import Case from '../models/Case.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import {
  EmployeeLawyer,
  EmployerLawyer,
  Arbitrator,
  DebateHistory,
  CaseContext,
} from '../services/courtAiServices.js';

const router = Router();

console.log('[CourtRouter] 法庭辩论路由加载成功');

interface CourtSession {
  caseId: string;
  employeeLawyer: EmployeeLawyer;
  employerLawyer: EmployerLawyer;
  arbitrator: Arbitrator;
  chatHistory: DebateHistory[];
  caseContext: CaseContext;
  createdAt: Date;
}

const activeSessions = new Map<string, CourtSession>();

router.get('/test', (req: Request, res: Response): void => {
  res.json({ success: true, message: '法庭辩论API正常运行！' });
});

router.post('/start', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('[CourtRouter] 收到启动法庭辩论请求');
    const { caseId, userApiKey } = req.body;

    if (!caseId) {
      res.status(400).json({ success: false, error: '案件ID不能为空' });
      return;
    }

    const caseDoc = await Case.findOne({
      _id: caseId,
      userId: req.userId,
      status: { $ne: 'deleted' },
    });

    if (!caseDoc) {
      res.status(404).json({ success: false, error: '案件不存在' });
      return;
    }

    console.log('[CourtRouter] 案件信息已获取，开始创建AI律师');

    const caseContext: CaseContext = {
      caseId: caseDoc._id.toString(),
      disputeType: caseDoc.disputeType,
      basicInfo: caseDoc.basicInfo,
      employmentInfo: caseDoc.employmentInfo,
      disputeInfo: caseDoc.disputeInfo,
      assessmentResult: caseDoc.assessmentResult,
    };

    const employeeLawyer = new EmployeeLawyer(userApiKey);
    const employerLawyer = new EmployerLawyer(userApiKey);
    const arbitrator = new Arbitrator(userApiKey);

    await employeeLawyer.initialize(caseContext);
    await employerLawyer.initialize(caseContext);

    console.log('[CourtRouter] AI律师已初始化，开始生成企业方开场辩论');

    const firstEmployerArgument = await employerLawyer.generateOpeningArgument();

    console.log('[CourtRouter] 企业方开场辩论已生成');

    const chatHistory: DebateHistory[] = [
      {
        role: 'employer',
        content: firstEmployerArgument,
        timestamp: new Date().toISOString(),
      },
    ];

    activeSessions.set(caseId, {
      caseId,
      employeeLawyer,
      employerLawyer,
      arbitrator,
      chatHistory,
      caseContext,
      createdAt: new Date(),
    });

    console.log('[CourtRouter] 会话已创建，返回响应');

    res.json({
      success: true,
      data: {
        caseId,
        chatHistory,
      },
    });
  } catch (error: any) {
    console.error('[CourtRouter] 启动法庭失败:', error);
    res.status(500).json({
      success: false,
      error: error?.message || '启动法庭失败，请稍后重试',
    });
  }
});

router.post('/debate', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('[CourtRouter] 收到继续辩论请求');
    const { caseId, chatHistory: currentHistory, userApiKey } = req.body;

    if (!caseId || !currentHistory) {
      res.status(400).json({ success: false, error: '案件ID和辩论历史不能为空' });
      return;
    }

    let session = activeSessions.get(caseId);

    if (!session) {
      const caseDoc = await Case.findOne({
        _id: caseId,
        userId: req.userId,
        status: { $ne: 'deleted' },
      });

      if (!caseDoc) {
        res.status(404).json({ success: false, error: '案件不存在' });
        return;
      }

      const caseContext: CaseContext = {
        caseId: caseDoc._id.toString(),
        disputeType: caseDoc.disputeType,
        basicInfo: caseDoc.basicInfo,
        employmentInfo: caseDoc.employmentInfo,
        disputeInfo: caseDoc.disputeInfo,
        assessmentResult: caseDoc.assessmentResult,
      };

      session = {
        caseId,
        employeeLawyer: new EmployeeLawyer(userApiKey),
        employerLawyer: new EmployerLawyer(userApiKey),
        arbitrator: new Arbitrator(userApiKey),
        chatHistory: currentHistory,
        caseContext,
        createdAt: new Date(),
      };

      await session.employeeLawyer.initialize(caseContext);
      await session.employerLawyer.initialize(caseContext);
    } else {
      session.chatHistory = currentHistory;
    }

    console.log('[CourtRouter] 开始生成劳动者方回应');
    const lastEmployerArgument = session.chatHistory
      .filter(h => h.role === 'employer')
      .slice(-1)[0]?.content || '';

    const employeeResponse = await session.employeeLawyer.generateRebuttal(
      session.chatHistory,
      lastEmployerArgument
    );
    console.log('[CourtRouter] 劳动者方回应已生成');

    session.chatHistory.push({
      role: 'employee',
      content: employeeResponse,
      timestamp: new Date().toISOString(),
    });

    console.log('[CourtRouter] 开始生成企业方回应');
    const employerResponse = await session.employerLawyer.generateRebuttal(
      session.chatHistory,
      employeeResponse
    );
    console.log('[CourtRouter] 企业方回应已生成');

    session.chatHistory.push({
      role: 'employer',
      content: employerResponse,
      timestamp: new Date().toISOString(),
    });

    activeSessions.set(caseId, session);

    res.json({
      success: true,
      data: {
        chatHistory: session.chatHistory,
      },
    });
  } catch (error: any) {
    console.error('[CourtRouter] 辩论失败:', error);
    res.status(500).json({
      success: false,
      error: error?.message || '辩论失败，请稍后重试',
    });
  }
});

router.post('/judge', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('[CourtRouter] 收到请求裁决请求');
    const { caseId, chatHistory: currentHistory, userApiKey } = req.body;

    if (!caseId || !currentHistory) {
      res.status(400).json({ success: false, error: '案件ID和辩论历史不能为空' });
      return;
    }

    let session = activeSessions.get(caseId);

    if (!session) {
      const caseDoc = await Case.findOne({
        _id: caseId,
        userId: req.userId,
        status: { $ne: 'deleted' },
      });

      if (!caseDoc) {
        res.status(404).json({ success: false, error: '案件不存在' });
        return;
      }

      const caseContext: CaseContext = {
        caseId: caseDoc._id.toString(),
        disputeType: caseDoc.disputeType,
        basicInfo: caseDoc.basicInfo,
        employmentInfo: caseDoc.employmentInfo,
        disputeInfo: caseDoc.disputeInfo,
        assessmentResult: caseDoc.assessmentResult,
      };

      session = {
        caseId,
        employeeLawyer: new EmployeeLawyer(userApiKey),
        employerLawyer: new EmployerLawyer(userApiKey),
        arbitrator: new Arbitrator(userApiKey),
        chatHistory: currentHistory,
        caseContext,
        createdAt: new Date(),
      };
    } else {
      session.chatHistory = currentHistory;
    }

    console.log('[CourtRouter] 开始生成仲裁裁决');
    const result = await session.arbitrator.generateJudgment(
      session.caseContext,
      session.chatHistory
    );
    console.log('[CourtRouter] 仲裁裁决已生成');

    res.json({
      success: true,
      data: {
        judgment: result.judgment,
        winner: result.winner,
      },
    });
  } catch (error: any) {
    console.error('[CourtRouter] 裁决失败:', error);
    res.status(500).json({
      success: false,
      error: error?.message || '裁决失败，请稍后重试',
    });
  }
});

export default router;

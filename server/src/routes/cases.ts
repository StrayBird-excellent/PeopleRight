import { Router, type Response } from 'express'
import Case from '../models/Case.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cases = await Case.find({
      userId: req.userId,
      status: { $ne: 'deleted' },
    })
      .select('-__v')
      .sort({ updatedAt: -1 })

    res.json({
      success: true,
      data: cases,
    })
  } catch (error: any) {
    console.error('Get cases error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '获取案件列表失败',
    })
  }
})

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const caseDoc = await Case.findOne({
      _id: req.params.id,
      userId: req.userId,
      status: { $ne: 'deleted' },
    }).select('-__v')

    if (!caseDoc) {
      res.status(404).json({ success: false, error: '案件不存在' })
      return
    }

    res.json({
      success: true,
      data: caseDoc,
    })
  } catch (error: any) {
    console.error('Get case error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '获取案件详情失败',
    })
  }
})

router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const caseDoc = await Case.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId,
        status: { $ne: 'deleted' },
      },
      { status: 'deleted' },
      { new: true },
    )

    if (!caseDoc) {
      res.status(404).json({ success: false, error: '案件不存在' })
      return
    }

    res.json({
      success: true,
      message: '案件已删除',
    })
  } catch (error: any) {
    console.error('Delete case error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '删除案件失败',
    })
  }
})

export default router

import { Router, type Response } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import Evidence from '../models/Evidence.js'
import Case from '../models/Case.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadsDir = path.resolve(__dirname, '..', '..', '..', 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf',
  'audio/mpeg', 'audio/wav', 'audio/mp4',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]

const MAX_FILE_SIZE = 20 * 1024 * 1024

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dateDir = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const dir = path.join(uploadsDir, dateDir)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    cb(null, dir)
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    cb(null, `${uniqueSuffix}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error(`不支持的文件类型: ${file.mimetype}，支持的类型: 图片、PDF、音频、Word文档、文本文件`))
    }
  },
})

const CATEGORY_LABELS: Record<string, string> = {
  payslip: '工资条',
  bank_record: '银行流水',
  chat_record: '聊天记录',
  recording: '录音证据',
  contract: '劳动合同',
  other: '其他证据',
}

const router = Router()

router.post('/:caseId/upload', authMiddleware, upload.array('files', 12), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { caseId } = req.params
    const category = (req.body.category as string) || 'other'

    if (!CATEGORY_LABELS[category]) {
      res.status(400).json({ success: false, error: '证据类别无效' })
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

    const files = req.files as Express.Multer.File[]
    if (!files || files.length === 0) {
      res.status(400).json({ success: false, error: '请选择要上传的文件' })
      return
    }

    const savedFiles = await Promise.all(
      files.map(async (file) => {
        const evidence = new Evidence({
          caseId,
          userId: req.userId,
          category,
          originalName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
          fileName: file.filename,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path,
        })
        return evidence.save()
      }),
    )

    res.json({
      success: true,
      data: savedFiles.map((f) => ({
        _id: f._id,
        caseId: f.caseId,
        category: f.category,
        categoryLabel: CATEGORY_LABELS[f.category],
        originalName: f.originalName,
        mimeType: f.mimeType,
        size: f.size,
        createdAt: f.createdAt,
      })),
    })
  } catch (error: any) {
    console.error('Evidence upload error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '文件上传失败',
    })
  }
})

router.get('/:caseId', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { caseId } = req.params

    const evidence = await Evidence.find({
      caseId,
      userId: req.userId,
    }).sort({ createdAt: -1 })

    const grouped: Record<string, any[]> = {}
    for (const e of evidence) {
      const cat = e.category
      if (!grouped[cat]) grouped[cat] = []
      grouped[cat].push({
        _id: e._id,
        caseId: e.caseId,
        category: e.category,
        categoryLabel: CATEGORY_LABELS[e.category],
        originalName: e.originalName,
        mimeType: e.mimeType,
        size: e.size,
        createdAt: e.createdAt,
      })
    }

    res.json({ success: true, data: grouped })
  } catch (error: any) {
    console.error('Evidence list error:', error)
    res.status(500).json({ success: false, error: error?.message || '获取证据列表失败' })
  }
})

router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const evidence = await Evidence.findOne({
      _id: req.params.id,
      userId: req.userId,
    })

    if (!evidence) {
      res.status(404).json({ success: false, error: '证据不存在' })
      return
    }

    try {
      if (fs.existsSync(evidence.path)) {
        fs.unlinkSync(evidence.path)
      }
    } catch {
    }

    await Evidence.deleteOne({ _id: evidence._id })

    res.json({ success: true })
  } catch (error: any) {
    console.error('Evidence delete error:', error)
    res.status(500).json({ success: false, error: error?.message || '删除证据失败' })
  }
})

export default router

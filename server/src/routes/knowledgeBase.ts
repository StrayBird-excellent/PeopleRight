import { Router, type Request, type Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import iconv from 'iconv-lite';
import { UploadedFileModel } from '../models/KnowledgeBase';
import { authMiddleware, type AuthRequest } from '../middleware/auth';
import { documentProcessor } from '../services/documentProcessor';
import { evidenceChainGenerator } from '../services/evidenceChainGenerator';

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    let originalName = file.originalname;
    try {
      if (Buffer.isBuffer(originalName)) {
        originalName = iconv.decode(originalName, 'GBK');
      } else if (typeof originalName === 'string') {
        const buffer = Buffer.from(originalName, 'binary');
        originalName = iconv.decode(buffer, 'GBK');
      }
    } catch (e) {
      console.log('Filename encoding error, using original:', e);
    }
    const fileName = documentProcessor.generateFileName(originalName);
    cb(null, fileName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }
});

router.get('/files', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;
    
    let query: any = { userId: req.userId, status: { $ne: 'failed' } };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { originalFileName: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const files = await UploadedFileModel.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    
    const total = await UploadedFileModel.countDocuments(query);
    
    res.json({
      success: true,
      data: files,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ success: false, error: '获取文件列表失败' });
  }
});

router.post('/upload', authMiddleware, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '请选择要上传的文件' });
    }

    let originalFileName = req.file.originalname;
    try {
      if (typeof originalFileName === 'string') {
        const buffer = Buffer.from(originalFileName, 'binary');
        originalFileName = iconv.decode(buffer, 'GBK');
      }
    } catch (e) {
      console.log('Original filename encoding error:', e);
    }

    const validation = documentProcessor.validateFile(req.file);
    if (!validation.valid) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: validation.error });
    }

    const userIdStorage = path.join(uploadsDir, req.userId);
    if (!fs.existsSync(userIdStorage)) {
      fs.mkdirSync(userIdStorage, { recursive: true });
    }

    const newFilePath = path.join(userIdStorage, req.file.filename);
    fs.renameSync(req.file.path, newFilePath);

    const fileRecord = await UploadedFileModel.create({
      userId: req.userId,
      fileName: req.file.filename,
      originalFileName: originalFileName,
      fileType: req.file.mimetype,
      filePath: newFilePath,
      fileSize: req.file.size,
      status: 'processing',
      category: req.body.category || 'uncategorized',
      tags: req.body.tags ? JSON.parse(req.body.tags) : []
    });

    const processFile = async () => {
      try {
        const fileType = originalFileName.split('.').pop() || '';
        const content = await documentProcessor.extractText(newFilePath, fileType);
        const embedding = await documentProcessor.generateEmbedding(content.text);

        await UploadedFileModel.findByIdAndUpdate(fileRecord._id, {
          status: 'completed',
          embedding,
          metadata: {
            keyPoints: content.keyPoints,
            textLength: content.text.length,
            ...content.metadata
          }
        });
      } catch (error) {
        console.error('File processing error:', error);
        await UploadedFileModel.findByIdAndUpdate(fileRecord._id, {
          status: 'failed',
          processingError: error instanceof Error ? error.message : '处理失败'
        });
      }
    };

    processFile().catch(console.error);

    res.json({
      success: true,
      data: {
        id: fileRecord._id,
        fileName: fileRecord.originalFileName,
        status: 'processing'
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, error: '文件上传失败' });
  }
});

router.get('/files/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const file = await UploadedFileModel.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }

    res.json({ success: true, data: file });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取文件信息失败' });
  }
});

router.get('/files/:id/download', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const file = await UploadedFileModel.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ success: false, error: '文件已被删除' });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalFileName)}"`);
    res.setHeader('Content-Type', file.fileType);
    res.sendFile(file.filePath);
  } catch (error) {
    res.status(500).json({ success: false, error: '文件下载失败' });
  }
});

router.put('/files/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { tags, category } = req.body;
    
    const file = await UploadedFileModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { tags, category },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }

    res.json({ success: true, data: file });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新文件信息失败' });
  }
});

router.delete('/files/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const file = await UploadedFileModel.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }

    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    await UploadedFileModel.deleteOne({ _id: req.params.id });

    res.json({ success: true, message: '文件删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: '文件删除失败' });
  }
});

router.post('/evidence-chain', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { fileIds, structureType = 'timeline', caseId, name } = req.body;

    if (!fileIds || fileIds.length === 0) {
      return res.status(400).json({ success: false, error: '请选择至少一个文件' });
    }

    const chain = await evidenceChainGenerator.generateEvidenceChain(req.userId, {
      fileIds,
      structureType,
      caseId
    });

    res.json({ success: true, data: chain });
  } catch (error) {
    console.error('Generate evidence chain error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : '生成证据链失败' 
    });
  }
});

router.get('/evidence-chains', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const chains = await evidenceChainGenerator.listChains(req.userId);
    res.json({ success: true, data: chains });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取证据链列表失败' });
  }
});

router.get('/evidence-chains/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const chain = await evidenceChainGenerator.getChain(req.userId, req.params.id);
    
    if (!chain) {
      return res.status(404).json({ success: false, error: '证据链不存在' });
    }

    res.json({ success: true, data: chain });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取证据链失败' });
  }
});

router.put('/evidence-chains/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, structureType } = req.body;
    
    const chain = await evidenceChainGenerator.updateChain(req.userId, req.params.id, {
      name,
      description,
      structureType
    });

    if (!chain) {
      return res.status(404).json({ success: false, error: '证据链不存在' });
    }

    res.json({ success: true, data: chain });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新证据链失败' });
  }
});

router.delete('/evidence-chains/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const chain = await evidenceChainGenerator.getChain(req.userId, req.params.id);
    
    if (!chain) {
      return res.status(404).json({ success: false, error: '证据链不存在' });
    }

    await evidenceChainGenerator.deleteChain(req.userId, req.params.id);
    res.json({ success: true, message: '证据链删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: '删除证据链失败' });
  }
});

router.post('/analyze-relationships', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { fileIds } = req.body;

    if (!fileIds || fileIds.length < 2) {
      return res.status(400).json({ success: false, error: '请选择至少两个文件进行分析' });
    }

    const result = await evidenceChainGenerator.analyzeEvidenceRelationships(req.userId, fileIds);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: '分析证据关系失败' });
  }
});

router.get('/categories', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const categories = await UploadedFileModel.distinct('category', { userId: req.userId });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取分类列表失败' });
  }
});

router.get('/stats', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const totalFiles = await UploadedFileModel.countDocuments({ userId: req.userId });
    const completedFiles = await UploadedFileModel.countDocuments({ userId: req.userId, status: 'completed' });
    const totalChains = await evidenceChainGenerator.listChains(req.userId).then(c => c.length);
    
    const totalSize = await UploadedFileModel.aggregate([
      { $match: { userId: req.userId } },
      { $group: { _id: null, total: { $sum: '$fileSize' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalFiles,
        completedFiles,
        totalChains,
        totalSize: totalSize[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取统计信息失败' });
  }
});

export default router;

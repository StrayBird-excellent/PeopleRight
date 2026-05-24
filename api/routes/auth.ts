import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from '../../server/src/config/index.js'
import User from '../../server/src/models/User.js'
import { authMiddleware, type AuthRequest } from '../../server/src/middleware/auth.js'

const router = Router()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, password, name } = req.body

    if (!phone || !password || !name) {
      res.status(400).json({ success: false, error: '手机号、密码和姓名不能为空' })
      return
    }

    if (password.length < 6) {
      res.status(400).json({ success: false, error: '密码长度不能少于6位' })
      return
    }

    const existingUser = await User.findOne({ phone })
    if (existingUser) {
      res.status(409).json({ success: false, error: '该手机号已注册' })
      return
    }

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const user = new User({ phone, passwordHash, name })
    await user.save()

    const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: '7d' })

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
      },
    })
  } catch (error: any) {
    console.error('Register error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '注册失败，请稍后重试',
    })
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, password } = req.body

    if (!phone || !password) {
      res.status(400).json({ success: false, error: '手机号和密码不能为空' })
      return
    }

    const user = await User.findOne({ phone })
    if (!user) {
      res.status(401).json({ success: false, error: '手机号或密码错误' })
      return
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      res.status(401).json({ success: false, error: '手机号或密码错误' })
      return
    }

    const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: '7d' })

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
      },
    })
  } catch (error: any) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '登录失败，请稍后重试',
    })
  }
})

router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash -__v')
    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' })
      return
    }

    res.json({
      id: user._id,
      name: user.name,
      phone: user.phone,
    })
  } catch (error: any) {
    console.error('Profile error:', error)
    res.status(500).json({
      success: false,
      error: error?.message || '获取用户信息失败',
    })
  }
})

export default router

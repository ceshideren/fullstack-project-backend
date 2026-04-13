const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = require('../lib/prisma')
const ApiResponse = require('../utils/response')

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json(ApiResponse.error('用户名或密码不能为空', 400))
    }

    const user = await prisma.user.findUnique({
      where: { username },
      include: { role: true }
    })

    if (!user) {
      return res.status(401).json(ApiResponse.error('用户名或密码错误', 401))
    }

    const isValid = await bcrypt.compare(password, user.passwordHash)
    if (!isValid) {
      return res.status(401).json(ApiResponse.error('用户名或密码错误', 401))
    }

    if (user.status === 0) {
      return res.status(403).json(ApiResponse.error('账号已被禁用', 403))
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })

    const token = jwt.sign(
      { userId: user.id, username: user.username, roleId: user.roleId },
      process.env.JWT_SECRET || 'super-secret-key',
      { expiresIn: '7d' }
    )

    return res.status(200).json(ApiResponse.success({
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        email: user.email,
        avatar: user.avatar,
        roleId: user.roleId,
        roleName: user.role?.name
      }
    }, '登录成功'))

  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

module.exports = router

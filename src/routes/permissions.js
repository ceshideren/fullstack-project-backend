const express = require('express')
const router = express.Router()
const prisma = require('../lib/prisma')
const ApiResponse = require('../utils/response')
const authMiddleware = require('../middlewares/auth')

router.use(authMiddleware)

router.get('/list', async (req, res) => {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: { createdAt: 'desc' }
    })

    return res.status(200).json(ApiResponse.success(permissions, '获取成功'))
  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

router.get('/:id', async (req, res) => {
  try {
    const permission = await prisma.permission.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        rolePermissions: {
          include: { role: true }
        }
      }
    })

    if (!permission) {
      return res.status(404).json(ApiResponse.error('权限不存在', 404))
    }

    const roles = permission.rolePermissions.map(rp => rp.role)

    return res.status(200).json(ApiResponse.success({
      ...permission,
      roles
    }, '获取成功'))
  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

router.post('/', async (req, res) => {
  try {
    const { name, code, description } = req.body

    if (!name || !code) {
      return res.status(400).json(ApiResponse.error('缺少必需参数', 400))
    }

    const existingPermission = await prisma.permission.findUnique({
      where: { code }
    })

    if (existingPermission) {
      return res.status(400).json(ApiResponse.error('权限编码已存在', 400))
    }

    const permission = await prisma.permission.create({
      data: { name, code, description }
    })

    return res.status(201).json(ApiResponse.success(permission, '创建成功'))
  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { name, description } = req.body

    const existingPermission = await prisma.permission.findUnique({
      where: { id: parseInt(req.params.id) }
    })

    if (!existingPermission) {
      return res.status(404).json(ApiResponse.error('权限不存在', 404))
    }

    const permission = await prisma.permission.update({
      where: { id: parseInt(req.params.id) },
      data: { name, description }
    })

    return res.status(200).json(ApiResponse.success(permission, '更新成功'))
  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const permissionId = parseInt(req.params.id)

    const existingPermission = await prisma.permission.findUnique({
      where: { id: permissionId }
    })

    if (!existingPermission) {
      return res.status(404).json(ApiResponse.error('权限不存在', 404))
    }

    await prisma.rolePermission.deleteMany({
      where: { permissionId }
    })

    await prisma.permission.delete({
      where: { id: permissionId }
    })

    return res.status(200).json(ApiResponse.success(null, '删除成功'))
  } catch (error) {
    console.error(error)
    return res.status(500).json(ApiResponse.error('服务器内部错误', 500))
  }
})

module.exports = router

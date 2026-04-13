const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

describe('Auth Module', () => {
  describe('Password Hashing', () => {
    test('should hash password correctly', async () => {
      const password = '123456'
      const hash = await bcrypt.hash(password, 10)

      expect(hash).toBeDefined()
      expect(hash).not.toBe(password)
      expect(hash.length).toBeGreaterThan(50)
    })

    test('should verify correct password', async () => {
      const password = '123456'
      const hash = await bcrypt.hash(password, 10)
      const isValid = await bcrypt.compare(password, hash)

      expect(isValid).toBe(true)
    })

    test('should reject incorrect password', async () => {
      const password = '123456'
      const hash = await bcrypt.hash(password, 10)
      const isValid = await bcrypt.compare('wrongpassword', hash)

      expect(isValid).toBe(false)
    })
  })
})

describe('API Response Format', () => {
  const ApiResponse = require('../src/utils/response')

  test('success response format', () => {
    const response = ApiResponse.success({ id: 1, name: 'test' }, 'Success')

    expect(response).toHaveProperty('code', 200)
    expect(response).toHaveProperty('message', 'Success')
    expect(response).toHaveProperty('data')
    expect(response).toHaveProperty('timestamp')
  })

  test('error response format', () => {
    const response = ApiResponse.error('Error message', 400)

    expect(response).toHaveProperty('code', 400)
    expect(response).toHaveProperty('message', 'Error message')
    expect(response).toHaveProperty('timestamp')
  })

  test('paginated response format', () => {
    const response = ApiResponse.paginated(
      [{ id: 1 }],
      10,
      1,
      5,
      'Success'
    )

    expect(response).toHaveProperty('code', 200)
    expect(response).toHaveProperty('message', 'Success')
    expect(response.data).toHaveProperty('list')
    expect(response.data).toHaveProperty('total', 10)
    expect(response.data).toHaveProperty('pagination')
    expect(response.data.pagination).toHaveProperty('page', 1)
    expect(response.data.pagination).toHaveProperty('pageSize', 5)
    expect(response.data.pagination).toHaveProperty('totalPages', 2)
  })
})

describe('Auth Middleware', () => {
  const authMiddleware = require('../src/middlewares/auth')

  test('should reject request without token', async () => {
    const req = { headers: {} }
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    }
    const next = jest.fn()

    await authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  test('should reject request with invalid token', async () => {
    const req = {
      headers: { authorization: 'Bearer invalid-token' }
    }
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    }
    const next = jest.fn()

    await authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  test('should accept request with valid token', async () => {
    const token = jwt.sign(
      { userId: 1, username: 'admin', roleId: 1 },
      'super-secret-key',
      { expiresIn: '7d' }
    )

    const req = {
      headers: { authorization: `Bearer ${token}` }
    }
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    }
    const next = jest.fn()

    await authMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(req.user).toHaveProperty('id', 1)
    expect(req.user).toHaveProperty('username', 'admin')
    expect(req.user).toHaveProperty('roleId', 1)
  })
})

describe('JWT Token', () => {
  test('should generate valid token', () => {
    const payload = { userId: 1, username: 'test' }
    const token = jwt.sign(payload, 'secret', { expiresIn: '7d' })

    expect(token).toBeDefined()
    expect(token.split('.')).toHaveLength(3)
  })

  test('should verify valid token', () => {
    const payload = { userId: 1, username: 'test' }
    const token = jwt.sign(payload, 'secret', { expiresIn: '7d' })
    const decoded = jwt.verify(token, 'secret')

    expect(decoded.userId).toBe(1)
    expect(decoded.username).toBe('test')
  })

  test('should reject expired token', () => {
    const payload = { userId: 1 }
    const token = jwt.sign(payload, 'secret', { expiresIn: '-1s' })

    expect(() => {
      jwt.verify(token, 'secret')
    }).toThrow()
  })
})

describe('Menu Tree Builder', () => {
  test('should build menu tree correctly', () => {
    const menus = [
      { id: 1, name: 'Menu 1', parentId: null },
      { id: 2, name: 'Menu 2', parentId: 1 },
      { id: 3, name: 'Menu 3', parentId: 1 },
      { id: 4, name: 'Menu 4', parentId: 2 }
    ]

    function buildMenuTree(menus, parentId = null) {
      return menus
        .filter(menu => menu.parentId === parentId)
        .map(menu => ({
          ...menu,
          children: buildMenuTree(menus, menu.id)
        }))
    }

    const tree = buildMenuTree(menus)

    expect(tree).toHaveLength(1)
    expect(tree[0].children).toHaveLength(2)
    expect(tree[0].children[0].children).toHaveLength(1)
  })
})

const jwt = require('jsonwebtoken')
const ApiResponse = require('../utils/response')

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(
        ApiResponse.error('未提供认证令牌', 401)
      )
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-key')
    
    req.user = {
      id: decoded.userId,
      username: decoded.username,
      roleId: decoded.roleId
    }
    
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json(
        ApiResponse.error('令牌已过期', 401)
      )
    }
    return res.status(401).json(
      ApiResponse.error('无效的认证令牌', 401)
    )
  }
}

module.exports = authMiddleware

class ApiResponse {
  static success(data = null, message = '操作成功', code = 200) {
    return {
      code,
      message,
      data,
      timestamp: new Date().toISOString()
    }
  }

  static error(message = '操作失败', code = 400, error = null) {
    const response = {
      code,
      message,
      timestamp: new Date().toISOString()
    }
    if (error) {
      response.error = {
        code: error.code || 'ERROR',
        details: error.message
      }
    }
    return response
  }

  static paginated(list, total, page = 1, pageSize = 10, message = '获取成功') {
    return {
      code: 200,
      message,
      data: { 
        list, 
        total,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      },
      timestamp: new Date().toISOString()
    }
  }
}

module.exports = ApiResponse

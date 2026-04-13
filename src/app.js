require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()
const port = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const authRoutes = require('./routes/auth')
const userRoutes = require('./routes/users')
const roleRoutes = require('./routes/roles')
const permissionRoutes = require('./routes/permissions')
const menuRoutes = require('./routes/menus')

app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)
app.use('/api/role', roleRoutes)
app.use('/api/permission', permissionRoutes)
app.use('/api/menu', menuRoutes)

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ code: 500, message: '服务器内部错误' })
})

app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`)
})

module.exports = app

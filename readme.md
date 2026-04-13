# Vue3 Admin 后端服务

基于 Node.js + Express + PostgreSQL + Prisma 的后端 API 服务，为 Vue3 Admin 前端系统提供数据接口支持。

## 技术栈

- **运行时**: Node.js
- **框架**: Express.js
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **认证**: JWT (jsonwebtoken)
- **密码加密**: bcryptjs
- **跨域**: cors
- **测试**: Jest
- **代码规范**: ESLint + Husky

## 项目结构

```
backend/
├── src/
│   ├── app.js                  # 应用入口
│   ├── lib/
│   │   └── prisma.js          # Prisma 客户端实例
│   ├── middlewares/
│   │   └── auth.js             # JWT 认证中间件
│   ├── routes/
│   │   ├── auth.js             # 认证路由
│   │   ├── users.js            # 用户路由
│   │   ├── roles.js            # 角色路由
│   │   ├── permissions.js      # 权限路由
│   │   └── menus.js            # 菜单路由
│   └── utils/
│       └── response.js         # 统一响应封装
├── prisma/
│   ├── schema.prisma           # Prisma 数据模型
│   ├── seed.js                 # 数据库种子
│   └── migrations/             # 数据库迁移
│       └── 20260410000000_initial_schema/
│           └── migration.sql
├── .husky/
│   └── pre-commit              # Git hooks
├── .env                        # 环境变量配置
├── eslint.config.js            # ESLint 配置
├── jest.config.js              # Jest 配置
└── package.json
```

## 环境要求

- Node.js >= 18.0.0
- PostgreSQL >= 13.x

## 快速开始

### 1. 环境配置

确保 `.env` 文件配置正确：

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://postgres:123456@localhost:5432/vue3_admin?schema=public&sslmode=prefer&connection_limit=10&pool_timeout=10&timezone=Asia/Shanghai"
JWT_SECRET=super-secret-key
```

### 2. 创建数据库

登录 PostgreSQL，执行以下命令创建数据库：

```sql
CREATE DATABASE vue3_admin;
```

### 3. 安装依赖

```bash
cd backend
npm install
```

### 4. 生成 Prisma Client

```bash
npm run prisma:generate
```

### 5. 执行数据库迁移

开发环境：
```bash
npm run prisma:migrate
```

生产环境：
```bash
npm run prisma:deploy
```

### 6. 初始化种子数据

```bash
npm run prisma:seed
```

> 此步骤会创建默认管理员账号：
> - **用户名**: admin
> - **密码**: 123456

### 7. 启动服务

开发模式（热重载）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

服务启动后访问: http://localhost:3000

## Prisma 研发规范

### 1. Schema 变更流程

#### 开发环境
```bash
# 1. 修改 prisma/schema.prisma

# 2. 创建迁移
npm run prisma:migrate

# 3. 生成客户端
npm run prisma:generate

# 4. 更新种子（如需要）
npm run prisma:seed
```

#### 生产环境
```bash
# 1. 部署代码
git pull origin main

# 2. 生成客户端
npm run prisma:generate

# 3. 执行迁移
npm run prisma:deploy

# 4. 验证
npx prisma migrate status
```

### 2. 代码规范

#### Prisma 查询规则
- 使用 `select` 或 `omit` 明确指定返回字段
- 敏感字段（passwordHash）必须排除
- 使用事务处理多表操作

```javascript
// 正确示例
const users = await prisma.user.findMany({
  select: {
    id: true,
    username: true,
    nickname: true,
    email: true
  }
})

// 错误示例
const users = await prisma.user.findMany()
delete users[0].passwordHash // 容易遗漏
```

#### 事务使用
```javascript
// 单个事务
await prisma.$transaction(async (tx) => {
  const role = await tx.role.create({ data })
  await tx.rolePermission.createMany({
    data: permissionIds.map(id => ({
      roleId: role.id,
      permissionId: id
    }))
  })
})

// 批量事务
await prisma.$transaction([
  prisma.user.update({ where: { id: 1 }, data: { status: 0 } }),
  prisma.user.update({ where: { id: 2 }, data: { status: 0 } })
])
```

### 3. CI/CD 阻断规则

以下情况将阻断代码提交：

- [ ] `prisma generate` 失败
- [ ] ESLint 检查未通过
- [ ] 单元测试覆盖率 < 70%
- [ ] Schema 未同步到迁移文件

### 4. Hot-Fix 分支策略

```
main (生产)
  ↑
release/1.x.x (预发布)
  ↑
hotfix/xxx (紧急修复) → 直接合并到 main
```

### 5. 常用命令

```bash
# 生成 Prisma Client
npm run prisma:generate

# 创建迁移 (开发)
npm run prisma:migrate

# 部署迁移 (生产)
npm run prisma:deploy

# 查看迁移状态
npm run prisma:status

# 重置数据库 (开发)
npm run prisma:reset

# 打开 Prisma Studio
npm run prisma:studio

# 运行测试
npm test

# 代码检查
npm run lint

# 一键启动 (生成 + 迁移 + 种子)
npm run db:setup
```

## API 接口文档

### 认证接口

#### POST /api/login
用户登录

**请求体**:
```json
{
  "username": "admin",
  "password": "123456"
}
```

**响应**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "nickname": "管理员",
      "email": "admin@example.com",
      "avatar": "https://...",
      "roleId": 1,
      "roleName": "超级管理员"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 用户接口

> 以下接口需要在请求头中携带 Token:
> `Authorization: Bearer <token>`

#### GET /api/user/info
获取当前登录用户信息

**响应**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": 1,
    "username": "admin",
    "nickname": "管理员",
    "email": "admin@example.com",
    "avatar": "https://...",
    "roleId": 1,
    "role": "超级管理员",
    "status": 1,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### GET /api/user/list
获取用户列表（分页）

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| keyword | string | 搜索关键字（用户名/昵称） |
| status | number | 状态筛选（0/1） |
| page | number | 页码，默认 1 |
| pageSize | number | 每页数量，默认 10 |

**响应**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "username": "admin",
        "nickname": "管理员",
        "email": "admin@example.com",
        "role": "超级管理员",
        "status": 1,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 1,
    "pagination": {
      "page": 1,
      "pageSize": 10,
      "total": 1,
      "totalPages": 1
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 角色接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/role/list | 获取角色列表 |
| GET | /api/role/:id | 获取角色详情 |
| POST | /api/role | 创建角色 |
| PUT | /api/role/:id | 更新角色 |
| DELETE | /api/role/:id | 删除角色 |

### 权限接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/permission/list | 获取权限列表 |
| GET | /api/permission/:id | 获取权限详情 |
| POST | /api/permission | 创建权限 |
| PUT | /api/permission/:id | 更新权限 |
| DELETE | /api/permission/:id | 删除权限 |

### 菜单接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/menu/list | 获取菜单树 |
| GET | /api/menu/:id | 获取菜单详情 |
| POST | /api/menu | 创建菜单 |
| PUT | /api/menu/:id | 更新菜单 |
| DELETE | /api/menu/:id | 删除菜单 |

## 统一响应格式

### 成功响应
```json
{
  "code": 200,
  "message": "操作成功",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 错误响应
```json
{
  "code": 400,
  "message": "错误描述",
  "error": {
    "code": "ERROR_CODE",
    "details": "详细错误信息"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 数据库表结构

### users 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| username | VARCHAR(50) | 用户名，唯一 |
| nickname | VARCHAR(100) | 昵称 |
| passwordHash | VARCHAR(255) | 密码哈希 |
| email | VARCHAR(100) | 邮箱 |
| phone | VARCHAR(20) | 手机号 |
| avatar | VARCHAR(500) | 头像 URL |
| roleId | INTEGER | 关联角色 ID |
| status | SMALLINT | 状态（1启用/0禁用） |
| lastLoginAt | TIMESTAMP | 最后登录时间 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### roles 角色表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| name | VARCHAR(50) | 角色名称 |
| code | VARCHAR(50) | 角色编码，唯一 |
| description | VARCHAR(255) | 描述 |
| status | SMALLINT | 状态 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### permissions 权限表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| name | VARCHAR(50) | 权限名称 |
| code | VARCHAR(100) | 权限编码，唯一 |
| description | VARCHAR(255) | 描述 |
| createdAt | TIMESTAMP | 创建时间 |

### menus 菜单表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| name | VARCHAR(50) | 菜单名称 |
| path | VARCHAR(200) | 路由路径 |
| icon | VARCHAR(100) | 图标 |
| component | VARCHAR(200) | 组件路径 |
| sort | INTEGER | 排序号 |
| parentId | INTEGER | 父菜单 ID |
| status | SMALLINT | 状态 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### rolePermissions 角色权限关联表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| roleId | INTEGER | 角色 ID |
| permissionId | INTEGER | 权限 ID |
| createdAt | TIMESTAMP | 创建时间 |

## 迁移文档

- [CHANGELOG](./CHANGELOG-prisma.md) - 详细变更日志
- [ROLLBACK](./ROLLBACK-prisma.md) - 回滚手册
- [DEPLOYMENT](./DEPLOYMENT-prisma.md) - 上线步骤

## 前端对接

前端项目已在 `vite.config.js` 中配置了 API 代理，将 `/api` 请求转发到 `http://localhost:3000`。

如需使用真实后端，请确保：
1. 后端服务已启动（http://localhost:3000）
2. 前端 `src/main.js` 中已注释掉 mock 引入

```javascript
// import './mock'  // 已注释，使用真实后端
```

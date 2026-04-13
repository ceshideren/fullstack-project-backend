# API 接口文档

> 基础路径：`http://localhost:3000/api`
>
> 全局认证：除登录外所有接口均需在请求头中携带 `Authorization: Bearer <token>`
>
> 全局响应格式：

```json
{
  "code": 200,
  "message": "操作成功",
  "data": { ... },
  "timestamp": "2026-04-11T13:00:00.000Z"
}
```

错误响应：

```json
{
  "code": 400,
  "message": "错误描述",
  "timestamp": "2026-04-11T13:00:00.000Z"
}
```

***

## 一、认证 Auth

**挂载路径**：`/api/auth`

### 1.1 登录

```
POST /api/auth/login
```

| 参数       | 类型     | 必填 | 说明  |
| -------- | ------ | -- | --- |
| username | string | 是  | 用户名 |
| password | string | 是  | 密码  |

**请求示例**

```json
{
  "username": "admin",
  "password": "123456"
}
```

**成功响应**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "nickname": "管理员",
      "email": "admin@example.com",
      "avatar": null,
      "roleId": 1,
      "roleName": "管理员"
    }
  }
}
```

***

## 二、用户管理 User

**挂载路径**：`/api/user` · 需要认证

### 2.1 获取当前用户信息

```
GET /api/user/info
```

**成功响应**

```json
{
  "code": 200,
  "data": {
    "id": 1,
    "username": "admin",
    "nickname": "管理员",
    "email": "admin@example.com",
    "phone": "13800138000",
    "avatar": null,
    "roleId": 1,
    "status": 1,
    "lastLoginAt": "2026-04-11T13:00:00.000Z",
    "createdAt": "2026-04-10T00:00:00.000Z",
    "updatedAt": "2026-04-11T13:00:00.000Z",
    "role": "管理员"
  }
}
```

### 2.2 获取用户列表

```
GET /api/user/list
```

| 参数       | 类型     | 必填 | 说明              |
| -------- | ------ | -- | --------------- |
| keyword  | string | 否  | 搜索关键词（匹配用户名或昵称） |
| status   | number | 否  | 状态筛选（1=正常，0=禁用） |
| page     | number | 否  | 页码，默认 1         |
| pageSize | number | 否  | 每页条数，默认 10      |

**成功响应**

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "username": "admin",
        "nickname": "管理员",
        "email": "admin@example.com",
        "phone": "13800138000",
        "avatar": null,
        "roleId": 1,
        "status": 1,
        "lastLoginAt": "2026-04-11T13:00:00.000Z",
        "createdAt": "2026-04-10T00:00:00.000Z",
        "updatedAt": "2026-04-11T13:00:00.000Z",
        "role": "管理员"
      }
    ],
    "total": 1,
    "pagination": {
      "page": 1,
      "pageSize": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

### 2.3 获取单个用户详情

```
GET /api/user/:id
```

### 2.4 创建用户

```
POST /api/user
```

| 参数       | 类型     | 必填 | 说明      |
| -------- | ------ | -- | ------- |
| username | string | 是  | 用户名     |
| nickname | string | 是  | 昵称      |
| password | string | 是  | 密码      |
| email    | string | 否  | 邮箱      |
| phone    | string | 否  | 手机号     |
| avatar   | string | 否  | 头像 URL  |
| roleId   | number | 否  | 角色 ID   |
| status   | number | 否  | 状态，默认 1 |

### 2.5 更新用户

```
PUT /api/user/:id
```

| 参数       | 类型     | 必填 | 说明     |
| -------- | ------ | -- | ------ |
| nickname | string | 否  | 昵称     |
| email    | string | 否  | 邮箱     |
| phone    | string | 否  | 手机号    |
| avatar   | string | 否  | 头像 URL |
| roleId   | number | 否  | 角色 ID  |
| status   | number | 否  | 状态     |

### 2.6 删除用户

```
DELETE /api/user/:id
```

> 不能删除当前登录用户

***

## 三、角色管理 Role

**挂载路径**：`/api/role` · 需要认证

### 3.1 获取角色列表

```
POST /api/role/list
```

| 参数 | 位置 | 类型 | 必填 | 说明 |
| ---- | ---- | ---- | ---- | ---- |
| 无   | body | -    | 否   | 请求体可为空（`{}`），仅需携带认证信息 |

**成功响应**

```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "管理员",
      "code": "admin",
      "description": "系统管理员",
      "status": 1,
      "createdAt": "2026-04-10T00:00:00.000Z",
      "updatedAt": "2026-04-10T00:00:00.000Z"
    }
  ]
}
```

### 3.2 获取单个角色详情（含权限列表）

```
GET /api/role/:id
```

**成功响应**

```json
{
  "code": 200,
  "data": {
    "id": 1,
    "name": "管理员",
    "code": "admin",
    "description": "系统管理员",
    "status": 1,
    "createdAt": "2026-04-10T00:00:00.000Z",
    "updatedAt": "2026-04-10T00:00:00.000Z",
    "permissions": [
      {
        "id": 1,
        "name": "用户管理",
        "code": "user:manage",
        "description": "操作用户"
      }
    ]
  }
}
```

### 3.3 创建角色

```
POST /api/role
```

| 参数            | 类型        | 必填 | 说明       |
| ------------- | --------- | -- | -------- |
| name          | string    | 是  | 角色名称     |
| code          | string    | 是  | 角色编码（唯一） |
| description   | string    | 否  | 描述       |
| status        | number    | 否  | 状态，默认 1  |
| permissionIds | number\[] | 否  | 权限 ID 数组 |

### 3.4 更新角色

```
PUT /api/role/:id
```

| 参数            | 类型        | 必填 | 说明                |
| ------------- | --------- | -- | ----------------- |
| name          | string    | 否  | 角色名称              |
| description   | string    | 否  | 描述                |
| status        | number    | 否  | 状态                |
| permissionIds | number\[] | 否  | 权限 ID 数组（会替换原有权限） |

### 3.5 删除角色

```
DELETE /api/role/:id
```

> 该角色下存在用户时无法删除

***

## 四、权限管理 Permission

**挂载路径**：`/api/permission` · 需要认证

### 4.1 获取权限列表

```
GET /api/permission/list
```

**成功响应**

```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "用户管理",
      "code": "user:manage",
      "description": "操作用户",
      "createdAt": "2026-04-10T00:00:00.000Z"
    }
  ]
}
```

### 4.2 获取单个权限详情（含关联角色列表）

```
GET /api/permission/:id
```

**成功响应**

```json
{
  "code": 200,
  "data": {
    "id": 1,
    "name": "用户管理",
    "code": "user:manage",
    "description": "操作用户",
    "createdAt": "2026-04-10T00:00:00.000Z",
    "roles": [
      {
        "id": 1,
        "name": "管理员",
        "code": "admin",
        "description": "系统管理员",
        "status": 1,
        "createdAt": "2026-04-10T00:00:00.000Z",
        "updatedAt": "2026-04-10T00:00:00.000Z"
      }
    ]
  }
}
```

### 4.3 创建权限

```
POST /api/permission
```

| 参数          | 类型     | 必填 | 说明       |
| ----------- | ------ | -- | -------- |
| name        | string | 是  | 权限名称     |
| code        | string | 是  | 权限编码（唯一） |
| description | string | 否  | 描述       |

### 4.4 更新权限

```
PUT /api/permission/:id
```

| 参数          | 类型     | 必填 | 说明   |
| ----------- | ------ | -- | ---- |
| name        | string | 否  | 权限名称 |
| description | string | 否  | 描述   |

### 4.5 删除权限

```
DELETE /api/permission/:id
```

***

## 五、菜单管理 Menu

**挂载路径**：`/api/menu` · 需要认证

### 5.1 获取菜单树列表

```
GET /api/menu/list
```

**成功响应**

```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "系统管理",
      "path": "/system",
      "icon": "Setting",
      "component": "/system/index",
      "sort": 1,
      "parentId": null,
      "status": 1,
      "createdAt": "2026-04-10T00:00:00.000Z",
      "updatedAt": "2026-04-10T00:00:00.000Z",
      "children": [
        {
          "id": 2,
          "name": "用户管理",
          "path": "/system/user",
          "icon": "User",
          "component": "/system/user/index",
          "sort": 1,
          "parentId": 1,
          "status": 1,
          "children": []
        }
      ]
    }
  ]
}
```

### 5.2 获取单个菜单详情

```
GET /api/menu/:id
```

### 5.3 创建菜单

```
POST /api/menu
```

| 参数        | 类型     | 必填 | 说明       |
| --------- | ------ | -- | -------- |
| name      | string | 是  | 菜单名称     |
| path      | string | 否  | 路由路径     |
| icon      | string | 否  | 图标名称     |
| component | string | 否  | 组件路径     |
| sort      | number | 否  | 排序，默认为 0 |
| parentId  | number | 否  | 父菜单 ID   |
| status    | number | 否  | 状态，默认 1  |

### 5.4 更新菜单

```
PUT /api/menu/:id
```

| 参数        | 类型     | 必填 | 说明     |
| --------- | ------ | -- | ------ |
| name      | string | 否  | 菜单名称   |
| path      | string | 否  | 路由路径   |
| icon      | string | 否  | 图标名称   |
| component | string | 否  | 组件路径   |
| sort      | number | 否  | 排序     |
| parentId  | number | 否  | 父菜单 ID |
| status    | number | 否  | 状态     |

> 更新时会检测循环引用，禁止将父级指向自身或自己的下级

### 5.5 删除菜单

```
DELETE /api/menu/:id
```

> 存在子菜单时无法删除

***

## 六、健康检查

**无需认证**

```
GET /health
```

**成功响应**

```json
{
  "status": "ok",
  "timestamp": "2026-04-11T13:00:00.000Z"
}
```

***

## 七、HTTP 状态码说明

| 状态码 | 说明             |
| --- | -------------- |
| 200 | 成功             |
| 201 | 创建成功           |
| 400 | 请求参数错误         |
| 401 | 未认证 / Token 无效 |
| 403 | 无权限 / 账号禁用     |
| 404 | 资源不存在          |
| 500 | 服务器内部错误        |

# 后端团队技能矩阵 (v1.0.0)

## 1. 技术栈

### 目的
掌握后端核心技术，确保项目开发效率和质量。

### 标准
- **Node.js 20**: 必修。
  - 验证方式：能够熟练使用 Node.js 20 进行后端开发，理解其异步编程模型和事件循环。
- **NestJS 10**: 必修。
  - 验证方式：能够熟练使用 NestJS 框架进行模块化开发，理解其依赖注入、装饰器等特性。
- **TypeScript 5**: 必修。
  - 验证方式：能够熟练使用 TypeScript 进行类型定义、接口设计，并能编写类型安全的后端服务。
- **PostgreSQL 15**: 必修。
  - 验证方式：能够熟练使用 PostgreSQL 数据库，进行数据建模、SQL 查询优化，并理解其事务特性。
- **Redis 7**: 必修。
  - 验证方式：能够熟练使用 Redis 进行缓存、消息队列、分布式锁等操作。
- **Docker**: 必修。
  - 验证方式：能够熟练使用 Docker 进行应用容器化，编写 Dockerfile 和 Docker Compose 文件。
- **Kubernetes**: 选修。
  - 验证方式：理解 Kubernetes 核心概念，能够部署和管理容器化应用。

### 违反处理
- 未掌握必修技术栈将影响项目开发进度和代码质量。

### 示例命令或配置片段
```typescript
// NestJS Controller 示例
import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('users')
export class UsersController {
  constructor(private readonly appService: AppService) {}

  @Get()
  findAll(): string {
    return this.appService.getHello();
  }

  @Post()
  create(@Body() createUserDto: any) {
    return `This action adds a new user with name ${createUserDto.name}`;
  }
}

// Dockerfile 示例
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "run", "start:prod"]
```

## 2. 工程能力

### 目的
提升后端工程化水平，确保项目可维护性、可扩展性和性能。

### 标准
- **DDD 分层实践**: 必修。
  - 验证方式：能够理解领域驱动设计（DDD）的核心概念，并在项目中进行分层实践（如领域层、应用层、基础设施层）。
- **Repository 模式**: 必修。
  - 验证方式：能够熟练使用 Repository 模式封装数据访问逻辑，实现领域对象与数据存储的解耦。
- **微服务接口版本管理**: 必修。
  - 验证方式：理解微服务接口版本管理的重要性，并能采用合适的策略（如 URL 版本、Header 版本）进行管理。
- **gRPC/REST 双协议支持**: 选修。
  - 验证方式：能够根据业务需求选择合适的通信协议，并能实现 gRPC 和 RESTful API 的开发。

### 违反处理
- 工程能力不足将导致项目代码混乱、难以维护和扩展。

### 示例命令或配置片段
```typescript
// Repository 模式示例 (伪代码)
interface UserRepository {
  findById(id: string): Promise<User>;
  save(user: User): Promise<void>;
}

class PrismaUserRepository implements UserRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<User> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async save(user: User): Promise<void> {
    await this.prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    });
  }
}
```

## 3. 质量保障

### 目的
确保后端服务质量，减少 bug，提升系统稳定性。

### 标准
- **Jest + Supertest 覆盖率 ≥85%**: 必修。
  - 验证方式：能够熟练使用 Jest 和 Supertest 编写单元测试和集成测试，覆盖关键业务逻辑，测试覆盖率 ≥85%。
- **K6 压测脚本**: 选修。
  - 验证方式：能够熟练使用 K6 编写压测脚本，模拟高并发场景，评估服务性能。
- **Sentry 异常追踪**: 必修。
  - 验证方式：能够集成 Sentry 进行异常追踪和报警，及时发现和解决生产环境问题。
- **Dependabot 安全补丁**: 选修。
  - 验证方式：能够配置 Dependabot，实现依赖安全补丁的自动更新。

### 违反处理
- 质量保障不足将导致服务 bug 频发，系统稳定性差。

### 示例命令或配置片段
```typescript
// Jest + Supertest 集成测试示例
import * as request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

describe('Users', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('/GET users', () => {
    return request(app.getHttpServer())
      .get('/users')
      .expect(200)
      .expect([]);
  });

  afterAll(async () => {
    await app.close();
  });
});

// K6 压测脚本示例 (JavaScript)
import http from 'k6/http';
import { check, sleep } from 'k6';

export default function () {
  const res = http.get('http://localhost:3000/users');
  check(res, { 'status was 200': (r) => r.status == 200 });
  sleep(1);
}
```

## 4. 交付标准

### 目的
明确后端服务交付质量标准，确保系统高可用和高性能。

### 标准
- **P99 延迟 ≤200 ms**: 必修。
  - 验证方式：通过压测工具（如 K6）或 APM 工具进行检测。
- **错误率 ≤0.1%**: 必修。
  - 验证方式：通过日志监控或 APM 工具进行检测。
- **灰度发布回滚时间 ≤5 min**: 必修。
  - 验证方式：通过实际演练进行检测。

### 违反处理
- 未达到交付标准将影响产品发布和用户体验。

### 示例命令或配置片段
```bash
# K6 运行示例
k6 run script.js
```

---

**版本**: v1.0.0
**相关文档**:
- [全局开发规范](../.trae/rules.md)
- [前端团队技能矩阵](../frontend/frontend-skills.md)

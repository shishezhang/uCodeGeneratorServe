# uCode Generator Server

RESTful API服务端,基于Nest.js框架构建。

## 技术栈

- **框架**: Nest.js 11.x
- **语言**: TypeScript
- **数据库**: MySQL
- **ORM**: TypeORM
- **API文档**: Swagger/OpenAPI
- **验证**: class-validator & class-transformer
- **包管理**: pnpm

## 功能特性

- ✅ 模块化架构设计
- ✅ RESTful API规范
- ✅ Swagger自动生成API文档
- ✅ 全局异常处理
- ✅ 请求数据验证
- ✅ 配置管理(环境变量)
- ✅ 日志系统
- ✅ 用户管理模块
- ✅ 角色管理模块

## 环境要求

- Node.js >= 20.x
- pnpm >= 10.x
- MySQL >= 8.0

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env`,并配置数据库连接:

```bash
cp .env.example .env
```

编辑 `.env` 文件:

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=ucode_generator
```

### 3. 启动应用

**注意**: TypeORM 在开发模式下会自动同步表结构到数据库,无需手动创建表。

```bash
# 开发模式(热重载)
pnpm run start:dev

# 生产模式
pnpm run build
pnpm run start:prod
```

应用启动后访问:
- API服务: http://localhost:3000/api
- Swagger文档: http://localhost:3000/api-docs

## 可用脚本

```bash
# 开发
pnpm run start:dev          # 开发模式(监听文件变化)
pnpm run start:debug        # 调试模式

# 构建
pnpm run build              # 构建生产版本

# 测试
pnpm run test               # 单元测试
pnpm run test:e2e           # E2E测试
pnpm run test:cov           # 测试覆盖率

# TypeORM (可选)
pnpm run typeorm            # TypeORM CLI

# 代码质量
pnpm run lint               # ESLint检查
pnpm run format             # Prettier格式化
```

## 项目结构

```
src/
├── common/                 # 公共模块
│   └── filters/           # 全局过滤器
├── config/                # 配置模块
├── modules/               # 业务模块
│   ├── user/             # 用户模块
│   │   ├── dto/          # 数据传输对象
│   │   ├── entities/     # TypeORM实体定义
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   └── user.module.ts
│   └── role/             # 角色模块
│       ├── dto/          # 数据传输对象
│       ├── entities/     # TypeORM实体定义
│       ├── role.controller.ts
│       ├── role.service.ts
│       └── role.module.ts
├── app.module.ts         # 根模块
└── main.ts              # 应用入口
```

## API文档

启动应用后,访问 http://localhost:3000/api-docs 查看完整的API文档。

### 用户管理API

- `POST /api/users` - 创建用户
- `GET /api/users` - 获取用户列表
- `GET /api/users/:id` - 获取单个用户
- `PATCH /api/users/:id` - 更新用户
- `DELETE /api/users/:id` - 删除用户

### 角色管理API

- `POST /api/roles` - 创建角色
- `GET /api/roles` - 获取角色列表
- `GET /api/roles/:id` - 获取单个角色
- `PATCH /api/roles/:id` - 更新角色
- `DELETE /api/roles/:id` - 删除角色

## License

MIT

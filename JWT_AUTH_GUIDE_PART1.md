# NestJS JWT认证实现指南 - Part 1: 核心概念

## 📦 第一步: 安装依赖

```bash
cd d:\.aliCould\uCodeGeneratorServe

# 安装JWT和Passport相关包
pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt

# 安装类型定义
pnpm add -D @types/passport-jwt @types/bcrypt
```

### 依赖说明

| 包名 | 说明 |
|------|------|
| `@nestjs/jwt` | NestJS官方JWT模块,提供JwtService用于生成和验证token |
| `@nestjs/passport` | NestJS官方Passport集成,提供认证守卫和装饰器 |
| `passport` | Node.js最流行的认证中间件框架 |
| `passport-jwt` | Passport的JWT认证策略实现 |
| `bcrypt` | 业界标准的密码哈希加密库 |

---

## 🏗️ 项目结构

```
src/modules/auth/
├── dto/
│   ├── login.dto.ts                # 登录请求DTO
│   └── login-response.dto.ts       # 登录响应DTO
├── guards/
│   └── jwt-auth.guard.ts           # JWT认证守卫
├── strategies/
│   └── jwt.strategy.ts             # JWT策略(核心)
├── interfaces/
│   └── jwt-payload.interface.ts    # JWT载荷接口
├── auth.controller.ts              # 认证控制器
├── auth.service.ts                 # 认证服务
└── auth.module.ts                  # 认证模块配置
```

---

## 🔐 核心原理

### JWT认证流程

```
1. 用户登录 → 验证用户名密码
2. 验证成功 → JwtService生成Token
3. 返回Token给前端
4. 前端在请求头中携带Token: Authorization: Bearer <token>
5. JwtAuthGuard拦截请求 → 提取Token
6. JwtStrategy验证Token → 解析载荷
7. 注入用户信息到request.user
8. 业务逻辑处理
```

### NestJS中的三个关键组件

1. **JwtModule** (来自@nestjs/jwt)
   - 提供`JwtService`用于生成和验证token
   - 配置签名密钥和过期时间

2. **JwtStrategy** (继承PassportStrategy)
   - 定义如何验证JWT token
   - 从token载荷中提取用户信息
   - 注入到request.user

3. **JwtAuthGuard** (继承AuthGuard)
   - 保护需要认证的路由
   - 自动调用JwtStrategy进行验证

---

## 📝 环境变量配置

**文件**: `.env`

```env
# JWT配置
JWT_SECRET=your-secret-key-at-least-32-characters-long-change-in-production
JWT_EXPIRES_IN=1h

# 生成强密钥命令(在终端执行):
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🎯 认证流程详解

### 步骤1: 用户登录

```typescript
// POST /auth/login
{
  "loginName": "koi",
  "password": "123456",
  "securityCode": "1234"
}

↓ AuthController接收请求
↓ AuthService.login()处理
↓ 验证用户名密码(bcrypt.compare)
↓ JwtService.sign()生成token
↓ 返回token

{
  "tokenValue": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

### 步骤2: 携带Token访问受保护接口

```
GET /koi/sysLoginUser/getLoginUserInfo
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

↓ JwtAuthGuard拦截
↓ 提取Token
↓ JwtStrategy验证Token签名和有效期
↓ JwtStrategy.validate()解析载荷
↓ 查询用户信息
↓ 注入到request.user
↓ 控制器处理业务逻辑
```

---

## 💡 关键概念说明

### 1. JWT Token结构

JWT由三部分组成,用`.`分隔:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.     ← Header(算法和类型)
eyJzdWIiOjEsImxvZ2luTmFtZSI6ImtvaS...     ← Payload(载荷数据)
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_...     ← Signature(签名)
```

- **Header**: `{ "alg": "HS256", "typ": "JWT" }`
- **Payload**: `{ "sub": 1, "loginName": "koi", "iat": 1234567890, "exp": 1234571490 }`
- **Signature**: 使用密钥对Header+Payload进行签名

**注意**: Payload是Base64编码,不是加密,任何人都可以解码。因此**不要在JWT中存储敏感信息**(如密码)。

### 2. PassportStrategy

NestJS使用Passport作为认证中间件框架。`PassportStrategy`是NestJS提供的基类,用于创建不同的认证策略。

```typescript
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // 继承PassportStrategy并传入passport-jwt的Strategy
  // Passport会自动注册这个策略为'jwt'
}
```

### 3. AuthGuard

`AuthGuard`是NestJS提供的守卫基类,用于触发Passport策略。

```typescript
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // 'jwt'是策略名称,对应JwtStrategy
  // AuthGuard会自动调用对应的Strategy进行验证
}
```

### 4. 密码加密(bcrypt)

**为什么使用bcrypt?**
- **哈希不可逆**: 无法从哈希值还原原密码
- **自动加盐**: 每次哈希结果都不同,防止彩虹表攻击
- **计算成本可调**: cost factor越高越安全

```typescript
// 加密密码
const hashedPassword = await bcrypt.hash('123456', 10);
// 结果: $2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW

// 验证密码
const isMatch = await bcrypt.compare('123456', hashedPassword);
// 结果: true
```

---

## 🚀 快速开始流程

```
1. 安装依赖 ✓
2. 创建JWT载荷接口
3. 创建登录DTO
4. 创建JWT策略 (核心)
5. 创建JWT守卫
6. 创建认证服务
7. 创建认证控制器
8. 创建认证模块
9. 在UserService中添加findByUsername方法
10. 在AppModule中导入AuthModule
11. 测试认证功能
```

接下来请查看 **JWT_AUTH_GUIDE_PART2.md** 了解详细的代码实现。

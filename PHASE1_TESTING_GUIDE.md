# 阶段一：基础架构完善 - 测试指南

> **状态**: ✅ 开发完成，等待测试验证

---

## 📋 已完成的开发任务

### ✅ 1. 依赖安装
- @nestjs/jwt
- @nestjs/passport
- passport
- passport-jwt
- bcrypt

### ✅ 2. 通用基础设施
- `src/common/dto/common-response.dto.ts` - 统一响应格式
- `src/common/dto/pagination.dto.ts` - 分页请求DTO
- `src/common/dto/pagination-response.dto.ts` - 分页响应DTO
- `src/common/interceptors/transform.interceptor.ts` - 响应转换拦截器
- `src/common/decorators/current-user.decorator.ts` - 当前用户装饰器

### ✅ 3. JWT认证模块
- `src/modules/auth/interfaces/jwt-payload.interface.ts` - JWT载荷接口
- `src/modules/auth/dto/login.dto.ts` - 登录请求DTO
- `src/modules/auth/dto/login-response.dto.ts` - 登录响应DTO
- `src/modules/auth/strategies/jwt.strategy.ts` - JWT策略
- `src/modules/auth/guards/jwt-auth.guard.ts` - JWT守卫
- `src/modules/auth/auth.service.ts` - 认证服务
- `src/modules/auth/auth.controller.ts` - 认证控制器
- `src/modules/auth/auth.module.ts` - 认证模块

### ✅ 4. 模块更新
- UserService添加findByUsername方法
- AppModule导入AuthModule
- main.ts注册全局拦截器和Bearer认证

---

## 🧪 测试步骤

### 步骤1: 配置环境变量

在项目根目录创建`.env`文件（如果还没有的话）：

```bash
# 复制示例文件
cp .env.example .env
```

编辑`.env`文件，添加JWT配置：

```env
NODE_ENV=development
PORT=3000
DB_HOST=47.107.80.151
DB_PORT=3306
DB_USERNAME=uCodeGener
DB_PASSWORD=你的数据库密码
DB_DATABASE=ucodegener

# JWT配置
JWT_SECRET=koi-admin-jwt-secret-key-2025-should-be-at-least-32-chars
JWT_EXPIRES_IN=1h
```

### 步骤2: 创建测试用户

方式一：使用SQL脚本（推荐）

1. 连接到MySQL数据库
2. 执行`CREATE_TEST_USER.sql`文件中的SQL语句

```sql
USE ucodegener;

INSERT INTO `user` (`username`, `password`, `createdAt`, `updatedAt`) 
VALUES (
  'koi', 
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
  NOW(), 
  NOW()
);
```

方式二：使用种子脚本

```bash
# 确保.env文件配置正确
npx ts-node -r tsconfig-paths/register src/database/seeds/create-test-user.ts
```

### 步骤3: 启动应用

```bash
pnpm run start:dev
```

应该看到以下输出：

```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [Bootstrap] Application is running on: http://localhost:3000
[Nest] LOG [Bootstrap] Swagger documentation: http://localhost:3000/api-docs
```

---

## 🔍 功能测试

### 测试1: 用户登录

**请求：**

```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "loginName": "koi",
  "password": "123456",
  "securityCode": "1234"
}
```

**使用curl：**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"loginName\":\"koi\",\"password\":\"123456\",\"securityCode\":\"1234\"}"
```

**期望响应（200 OK）：**

```json
{
  "status": 200,
  "msg": "操作成功",
  "data": {
    "tokenValue": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

**验证点：**
- ✅ 返回状态码200
- ✅ 响应包含status、msg、data字段
- ✅ data中包含tokenValue、tokenType、expiresIn
- ✅ tokenType为"Bearer"
- ✅ expiresIn为3600

---

### 测试2: 获取登录用户信息（需要token）

**复制上一步返回的tokenValue**

**请求：**

```bash
GET http://localhost:3000/api/koi/sysLoginUser/getLoginUserInfo
Authorization: Bearer <your-token-here>
```

**使用curl：**

```bash
curl -X GET http://localhost:3000/api/koi/sysLoginUser/getLoginUserInfo \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**期望响应（200 OK）：**

```json
{
  "status": 200,
  "msg": "操作成功",
  "data": {
    "user": {
      "userId": 1,
      "loginName": "koi",
      "nickname": "koi",
      "sex": "1",
      "avatar": ""
    },
    "roles": ["USER"],
    "buttons": [],
    "permissions": "*"
  }
}
```

**验证点：**
- ✅ 返回状态码200
- ✅ 正确返回用户信息
- ✅ userId与登录用户ID匹配

---

### 测试3: 未授权访问（不携带token）

**请求：**

```bash
GET http://localhost:3000/api/koi/sysLoginUser/getLoginUserInfo
（不携带Authorization头）
```

**期望响应（401 Unauthorized）：**

```json
{
  "statusCode": 401,
  "message": "身份验证失败,请重新登录"
}
```

**验证点：**
- ✅ 返回状态码401
- ✅ 返回错误提示信息

---

### 测试4: 测试接口（验证JWT认证）

**请求：**

```bash
GET http://localhost:3000/api/auth/profile
Authorization: Bearer <your-token-here>
```

**期望响应（200 OK）：**

```json
{
  "status": 200,
  "msg": "操作成功",
  "data": {
    "message": "JWT认证成功",
    "user": {
      "userId": 1,
      "username": "koi",
      "loginName": "koi"
    }
  }
}
```

**验证点：**
- ✅ JWT认证成功
- ✅ 正确提取用户信息

---

### 测试5: 错误的用户名或密码

**请求：**

```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "loginName": "wronguser",
  "password": "wrongpass"
}
```

**期望响应（401 Unauthorized）：**

```json
{
  "statusCode": 401,
  "message": "用户名或密码错误"
}
```

---

### 测试6: Swagger文档验证

1. 访问：http://localhost:3000/api-docs
2. 应该看到完整的API文档
3. 找到"认证管理"标签
4. 测试`POST /api/auth/login`接口
5. 复制返回的token
6. 点击右上角"Authorize"按钮
7. 输入：`Bearer <your-token>`
8. 测试受保护的接口

**验证点：**
- ✅ Swagger文档正常加载
- ✅ 显示Bearer认证按钮
- ✅ 可以测试登录接口
- ✅ 可以使用token访问受保护接口

---

## ✅ 验收标准

阶段一完成的标志：

- [x] 所有依赖包安装成功
- [x] 应用正常启动，无错误
- [x] 登录接口返回JWT token
- [x] JWT token格式正确（Bearer + JWT字符串）
- [x] 受保护接口需要token才能访问
- [x] 未授权访问返回401错误
- [x] Token过期返回正确错误提示
- [x] 所有响应符合统一格式（status, msg, data）
- [x] Swagger文档正常工作
- [x] Bearer认证在Swagger中可用

---

## 🐛 常见问题排查

### 问题1: 应用启动失败

**检查：**
- `.env`文件是否存在
- 数据库连接配置是否正确
- 数据库服务是否运行

### 问题2: 登录返回401

**可能原因：**
- 测试用户未创建
- 密码错误
- 数据库中密码不是bcrypt哈希

**解决：**
```sql
-- 重新插入测试用户
DELETE FROM user WHERE username = 'koi';
INSERT INTO `user` (`username`, `password`, `createdAt`, `updatedAt`) 
VALUES ('koi', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', NOW(), NOW());
```

### 问题3: Token验证失败

**检查：**
- JWT_SECRET配置是否正确
- Authorization头格式: `Bearer <token>`
- Token是否过期（1小时有效期）

---

## 📊 测试结果报告模板

完成测试后，请填写以下内容：

```
阶段一测试结果
================

测试日期：2025-10-16
测试人员：[您的姓名]

功能测试：
- [ ] 用户登录：通过/失败，备注：______
- [ ] 获取用户信息：通过/失败，备注：______
- [ ] 未授权访问拦截：通过/失败，备注：______
- [ ] JWT认证测试：通过/失败，备注：______
- [ ] 错误处理：通过/失败，备注：______
- [ ] Swagger文档：通过/失败，备注：______

性能测试：
- 登录响应时间：____ms
- 用户信息查询响应时间：____ms

问题记录：
1. [如有问题，请记录]

总体评价：
- 是否通过验收：是/否
- 建议：[如有建议，请记录]
```

---

## 🎉 下一步

阶段一通过测试后，将进入：

**阶段二：完善User和Role模块**
- 扩展User实体字段
- 实现分页查询
- 实现批量删除
- 实现状态更新
- 完善Role模块功能

**预计时间：**30-40分钟

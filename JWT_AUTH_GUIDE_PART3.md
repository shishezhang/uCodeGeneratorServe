# NestJS JWT认证实现指南 - Part 3: 模块整合与测试

## 📦 模块整合

### 7. 认证控制器

**文件**: `src/modules/auth/auth.controller.ts`

```typescript
import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * 认证控制器
 * 
 * 处理认证相关的HTTP请求
 * 
 * 路由说明:
 * - /auth/login: 用户登录
 * - /koi/sysLoginUser/getLoginUserInfo: 获取登录用户信息(需认证)
 * - /auth/profile: 测试接口(需认证)
 */
@ApiTags('auth') // Swagger文档标签
@Controller()     // 不设置前缀,在方法中指定完整路径
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 用户登录接口
   * 
   * POST /auth/login
   * 
   * 流程:
   * 1. 接收前端发送的登录信息
   * 2. 调用AuthService验证用户名密码
   * 3. 生成JWT token
   * 4. 返回token给前端
   * 
   * 前端使用:
   * ```javascript
   * const response = await axios.post('/auth/login', {
   *   loginName: 'koi',
   *   password: '123456',
   *   securityCode: '1234'
   * });
   * 
   * // 保存token
   * localStorage.setItem('token', response.data.tokenValue);
   * ```
   * 
   * @param loginDto - 登录信息
   * @returns JWT token和相关信息
   */
  @Post('auth/login')
  @HttpCode(HttpStatus.OK) // 登录成功返回200而不是默认的201
  @ApiOperation({ summary: '用户登录' })
  @ApiResponse({
    status: 200,
    description: '登录成功',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: '用户名或密码错误',
  })
  @ApiResponse({
    status: 400,
    description: '请求参数验证失败',
  })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(loginDto);
  }

  /**
   * 获取登录用户信息接口
   * 
   * GET /koi/sysLoginUser/getLoginUserInfo
   * 
   * 这是一个受保护的接口,需要JWT token认证
   * 
   * 流程:
   * 1. JwtAuthGuard拦截请求
   * 2. 从Authorization头中提取token
   * 3. JwtStrategy验证token并解析用户信息
   * 4. 用户信息注入到request.user
   * 5. 控制器获取用户ID并查询完整信息
   * 
   * 前端使用:
   * ```javascript
   * const response = await axios.get('/koi/sysLoginUser/getLoginUserInfo', {
   *   headers: {
   *     'Authorization': `Bearer ${localStorage.getItem('token')}`
   *   }
   * });
   * ```
   * 
   * @param req - 请求对象,包含经过JWT认证后的用户信息
   * @returns 用户完整信息(基本信息、角色、权限等)
   */
  @Get('koi/sysLoginUser/getLoginUserInfo')
  @UseGuards(JwtAuthGuard) // 使用JWT守卫保护此接口
  @ApiBearerAuth()         // Swagger文档中显示需要Bearer token
  @ApiOperation({ summary: '获取登录用户信息' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
  })
  @ApiResponse({
    status: 401,
    description: '未授权,token无效或已过期',
  })
  async getLoginUserInfo(@Req() req) {
    /**
     * req.user是由JwtStrategy.validate()方法返回的用户信息
     * 
     * 结构:
     * {
     *   userId: number,
     *   username: string,
     *   loginName: string
     * }
     */
    const userId = req.user.userId;
    return this.authService.getLoginUserInfo(userId);
  }

  /**
   * 获取当前用户资料 - 测试接口
   * 
   * GET /auth/profile
   * 
   * 这是一个简单的测试接口,用于验证JWT认证是否正常工作
   * 直接返回JWT认证后注入的用户信息
   * 
   * @param req - 请求对象
   * @returns 当前登录用户的基本信息
   */
  @Get('auth/profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户资料(测试接口)' })
  @ApiResponse({
    status: 200,
    description: '返回JWT认证后的用户信息',
  })
  getProfile(@Req() req) {
    /**
     * 直接返回request.user
     * 这是验证JWT认证是否正常工作的好方法
     */
    return {
      message: 'JWT认证成功',
      user: req.user,
    };
  }

  /**
   * 用户登出接口(可选)
   * 
   * POST /auth/logout
   * 
   * 注意: JWT是无状态的,服务端无法主动撤销token
   * 登出通常在前端处理:
   * 1. 删除localStorage中的token
   * 2. 清空用户状态
   * 3. 跳转到登录页
   * 
   * 如果需要服务端登出功能,可以:
   * 1. 维护token黑名单(Redis)
   * 2. 使用token版本号机制
   * 3. 缩短token有效期
   */
  // @Post('auth/logout')
  // @UseGuards(JwtAuthGuard)
  // @ApiBearerAuth()
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: '用户登出' })
  // async logout(@Req() req) {
  //   // 可以在这里记录登出日志
  //   // await this.loginLogService.create({
  //   //   loginName: req.user.username,
  //   //   action: 'logout',
  //   // });
  //   
  //   return {
  //     message: '登出成功'
  //   };
  // }
}
```

---

### 8. 认证模块

**文件**: `src/modules/auth/auth.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UserModule } from '../user/user.module';

/**
 * 认证模块
 * 
 * 职责:
 * 1. 整合JWT认证相关的所有组件
 * 2. 配置JWT模块(密钥、过期时间等)
 * 3. 配置Passport模块
 * 4. 注册JWT策略
 * 5. 提供认证服务和控制器
 * 
 * 使用了NestJS的模块化设计,将认证功能封装成独立模块
 * 其他模块需要使用认证功能时,导入AuthModule即可
 */
@Module({
  imports: [
    /**
     * 1. 导入User模块
     * 
     * 为什么需要导入?
     * - AuthService需要使用UserService查询用户信息
     * - JwtStrategy需要使用UserService验证用户是否存在
     * 
     * NestJS的依赖注入要求:
     * 如果要使用其他模块的服务,必须导入该模块
     */
    UserModule,

    /**
     * 2. 配置Passport模块
     * 
     * PassportModule是@nestjs/passport提供的模块
     * 用于集成Passport认证中间件
     * 
     * register()方法用于同步配置
     * defaultStrategy: 指定默认使用的策略名称
     * - 'jwt': 使用JWT策略
     * - 'local': 使用本地策略(用户名密码)
     * - 'google': 使用Google OAuth策略
     * 
     * 设置defaultStrategy后,@UseGuards(AuthGuard())会自动使用该策略
     */
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),

    /**
     * 3. 配置JWT模块
     * 
     * JwtModule是@nestjs/jwt提供的模块
     * 提供JwtService用于生成和验证JWT token
     * 
     * registerAsync()用于异步配置:
     * - 可以从环境变量读取配置
     * - 可以注入其他服务进行动态配置
     * 
     * 为什么使用异步配置?
     * - 密钥应该从环境变量读取,不能硬编码
     * - 不同环境(开发/测试/生产)使用不同的配置
     */
    JwtModule.registerAsync({
      /**
       * 导入ConfigModule
       * 用于读取环境变量
       */
      imports: [ConfigModule],
      
      /**
       * 注入ConfigService
       * ConfigService提供get()方法读取环境变量
       */
      inject: [ConfigService],
      
      /**
       * 工厂函数
       * 返回JWT模块的配置对象
       */
      useFactory: async (configService: ConfigService) => ({
        /**
         * secret: JWT签名密钥
         * 
         * 这是JWT安全性的核心
         * 
         * 重要提示:
         * 1. 生产环境必须使用强随机密钥(至少32字符)
         * 2. 密钥必须保密,不能泄露
         * 3. 开发和生产环境使用不同的密钥
         * 4. 定期更换密钥(需要考虑已签发token的处理)
         * 
         * 生成强密钥:
         * node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
         * 
         * 配置方式:
         * 在.env文件中设置: JWT_SECRET=your-secret-key
         */
        secret:
          configService.get<string>('JWT_SECRET') ||
          'your-secret-key-change-in-production',

        /**
         * signOptions: token签名选项
         */
        signOptions: {
          /**
           * expiresIn: token过期时间
           * 
           * 格式:
           * - '1h': 1小时
           * - '7d': 7天
           * - '30m': 30分钟
           * - '1y': 1年
           * - 3600: 3600秒(1小时)
           * 
           * 推荐设置:
           * - Web应用: 1-2小时
           * - 移动应用: 7-30天
           * - API服务: 1小时
           * 
           * 安全考虑:
           * - 时间越短越安全,但用户体验越差
           * - 可以配合刷新token机制延长登录时间
           * - 敏感操作可以要求重新验证
           */
          expiresIn: '1h',
          
          /**
           * 其他可选配置:
           * 
           * algorithm: 签名算法
           * - 'HS256': HMAC-SHA256(默认,对称加密)
           * - 'RS256': RSA-SHA256(非对称加密,更安全)
           * 
           * issuer: token签发者
           * - 标识谁签发的token
           * - 例如: 'https://your-domain.com'
           * 
           * audience: token接收者
           * - 标识token的目标受众
           * - 例如: 'https://api.your-domain.com'
           */
        },
      }),
    }),
  ],

  /**
   * 注册控制器
   * 
   * AuthController提供HTTP接口:
   * - POST /auth/login: 登录
   * - GET /koi/sysLoginUser/getLoginUserInfo: 获取用户信息
   */
  controllers: [AuthController],

  /**
   * 注册服务提供者
   */
  providers: [
    /**
     * AuthService: 认证服务
     * 处理认证相关的业务逻辑
     */
    AuthService,
    
    /**
     * JwtStrategy: JWT策略
     * 
     * 重要: JwtStrategy会被Passport自动识别和注册
     * 
     * 工作原理:
     * 1. JwtStrategy继承自PassportStrategy(Strategy)
     * 2. PassportStrategy的构造函数会将策略注册到Passport
     * 3. 策略名称默认为'jwt'
     * 4. AuthGuard('jwt')会自动调用这个策略
     * 
     * 不需要手动注册,只需要将其添加到providers数组
     */
    JwtStrategy,
  ],

  /**
   * 导出服务
   * 
   * 导出后,其他模块导入AuthModule就可以使用AuthService
   * 
   * 使用场景:
   * - 其他模块需要生成token
   * - 其他模块需要验证密码
   * - 其他模块需要哈希密码
   */
  exports: [
    AuthService,
    // 可以选择导出JwtModule,让其他模块直接使用JwtService
    // JwtModule,
  ],
})
export class AuthModule {}
```

---

### 9. 更新AppModule

**文件**: `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { UserModule } from './modules/user/user.module';
import { User } from './modules/user/entities/user.entity';
import { RoleModule } from './modules/role/role.module';
import { Role } from './modules/role/entities/role.entity';
import { AuthModule } from './modules/auth/auth.module'; // ← 导入认证模块

/**
 * 应用根模块
 * 
 * 整合所有功能模块
 */
@Module({
  imports: [
    /**
     * 全局配置模块
     * 用于读取.env环境变量
     */
    NestConfigModule.forRoot({
      isGlobal: true, // 设为全局,所有模块都可以注入ConfigService
      envFilePath: '.env', // 指定环境变量文件路径
    }),
    
    /**
     * TypeORM数据库配置
     */
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || '47.107.80.151',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      username: process.env.DB_USERNAME || 'uCodeGener',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'ucodegener',
      entities: [User, Role],
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
    }),
    
    /**
     * 自定义配置模块
     */
    ConfigModule,
    
    /**
     * 业务功能模块
     */
    UserModule,
    RoleModule,
    AuthModule, // ← 添加认证模块
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

---

### 10. 更新UserService

**文件**: `src/modules/user/user.service.ts`

在UserService中添加findByUsername方法:

```typescript
/**
 * 根据用户名查找用户
 * 
 * 用于登录时验证用户
 * 
 * @param username - 用户名
 * @returns 用户实体(包含密码) 或 null
 */
async findByUsername(username: string): Promise<User | null> {
  this.logger.log(`查询用户: ${username}`);
  
  return this.userRepository.findOne({
    where: { username },
    // 如果User实体中password字段设置了{ select: false }
    // 需要显式指定查询密码字段
    // select: ['id', 'username', 'password', 'createdAt', 'updatedAt'],
  });
}
```

---

## 🧪 测试JWT认证

### 方式1: 使用Postman/Apifox

#### 1. 测试登录接口

```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "loginName": "john_doe",
  "password": "password123"
}
```

**期望响应** (200 OK):
```json
{
  "tokenValue": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImxvZ2luTmFtZSI6ImpvaG5fZG9lIiwiaWF0IjoxNzM0MzM2MDAwLCJleHAiOjE3MzQzMzk2MDB9.signature",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

#### 2. 测试获取用户信息接口

```
GET http://localhost:3000/koi/sysLoginUser/getLoginUserInfo
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**期望响应** (200 OK):
```json
{
  "user": {
    "userId": 1,
    "loginName": "john_doe",
    "nickname": "john_doe",
    "sex": "1",
    "avatar": ""
  },
  "roles": ["USER"],
  "buttons": [],
  "permissions": "*"
}
```

#### 3. 测试未授权访问

```
GET http://localhost:3000/koi/sysLoginUser/getLoginUserInfo
(不携带Authorization头)
```

**期望响应** (401 Unauthorized):
```json
{
  "statusCode": 401,
  "message": "身份验证失败,请重新登录",
  "error": "Unauthorized"
}
```

---

### 方式2: 使用curl命令

```bash
# 1. 登录获取token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"loginName":"john_doe","password":"password123"}'

# 2. 使用token访问受保护接口
curl -X GET http://localhost:3000/koi/sysLoginUser/getLoginUserInfo \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 3. 测试profile接口
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

### 方式3: 访问Swagger文档测试

1. 启动应用: `pnpm run start:dev`
2. 访问: http://localhost:3000/api-docs
3. 找到 `auth` 标签
4. 测试 `/auth/login` 接口
5. 复制返回的token
6. 点击页面右上角的 `Authorize` 按钮
7. 输入: `Bearer <your-token>`
8. 测试其他受保护的接口

---

## 🔍 常见问题排查

### 问题1: 401 Unauthorized

**可能原因:**
- Token格式错误(没有Bearer前缀)
- Token已过期
- Token签名无效(密钥不匹配)
- 用户已被删除

**解决方法:**
```typescript
// 检查token格式
console.log(headers.authorization); // 应该是: Bearer eyJ...

// 检查密钥配置
console.log(process.env.JWT_SECRET);

// 检查token有效期
const decoded = jwtService.decode(token);
console.log(decoded.exp); // 过期时间戳
```

### 问题2: User service not found

**原因:** AuthModule没有导入UserModule

**解决:** 在`auth.module.ts`的imports中添加UserModule

### 问题3: 密码验证总是失败

**可能原因:**
- 数据库中的密码不是bcrypt哈希
- 密码字段为null

**解决:**
```typescript
// 创建测试用户时使用hashPassword
const hashedPassword = await authService.hashPassword('123456');
await userService.create({
  username: 'test',
  password: hashedPassword,
});
```

---

## 📚 扩展功能

### 1. 刷新Token机制

```typescript
// 生成刷新token
const refreshToken = this.jwtService.sign(payload, {
  expiresIn: '7d', // 刷新token有效期更长
});

// 刷新access token
async refreshToken(refreshToken: string) {
  const payload = this.jwtService.verify(refreshToken);
  return this.generateToken({ id: payload.sub });
}
```

### 2. Token黑名单(Redis)

```typescript
// 登出时将token加入黑名单
async logout(token: string) {
  const decoded = this.jwtService.decode(token);
  const ttl = decoded.exp - Math.floor(Date.now() / 1000);
  await this.redis.setex(`blacklist:${token}`, ttl, '1');
}

// 验证时检查黑名单
async validate(payload: JwtPayload) {
  const token = this.request.headers.authorization.split(' ')[1];
  const isBlacklisted = await this.redis.exists(`blacklist:${token}`);
  if (isBlacklisted) {
    throw new UnauthorizedException('Token已失效');
  }
  // ...
}
```

### 3. 权限守卫

```typescript
// roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    return roles.some(role => user.roles.includes(role));
  }
}

// 使用
@Get('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
getAdminData() {}
```

---

## ✅ 完成检查清单

- [ ] 安装所有依赖包
- [ ] 创建JWT载荷接口
- [ ] 创建登录DTO
- [ ] 创建JWT策略
- [ ] 创建JWT守卫
- [ ] 创建认证服务
- [ ] 创建认证控制器
- [ ] 创建认证模块
- [ ] 在UserService中添加findByUsername方法
- [ ] 在AppModule中导入AuthModule
- [ ] 配置环境变量(JWT_SECRET)
- [ ] 测试登录接口
- [ ] 测试受保护接口
- [ ] 测试token过期情况
- [ ] 在Swagger文档中验证

---

## 🎉 总结

通过本指南,您已经学会了:

1. **NestJS官方JWT认证方案**
   - 使用`@nestjs/jwt`和`@nestjs/passport`
   - 不需要手写JWT验证逻辑
   
2. **核心组件**
   - JwtModule: 生成和验证token
   - JwtStrategy: 定义验证规则
   - JwtAuthGuard: 保护路由
   
3. **安全最佳实践**
   - 使用bcrypt加密密码
   - 从环境变量读取密钥
   - 设置合理的token有效期
   - 不在JWT中存储敏感信息

现在您可以开始实现后续的业务模块了！

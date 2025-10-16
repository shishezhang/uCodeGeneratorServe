# NestJS JWT认证实现指南 - Part 2: 详细代码实现

## 📝 完整代码实现(附详细注释)

### 1. JWT载荷接口

**文件**: `src/modules/auth/interfaces/jwt-payload.interface.ts`

```typescript
/**
 * JWT载荷接口
 * 
 * 定义存储在JWT token中的数据结构
 * 
 * 重要提示:
 * - JWT的载荷是Base64编码,不是加密,任何人都可以解码查看
 * - 不要在载荷中存储敏感信息(密码、信用卡号等)
 * - 只存储必要的用户标识信息
 */
export interface JwtPayload {
  /**
   * 用户ID
   * 
   * 使用'sub'(subject)是JWT的标准字段名
   * 表示token的主体对象(通常是用户ID)
   */
  sub: number;

  /**
   * 登录名/用户名
   * 
   * 用于显示和日志记录
   */
  loginName: string;

  /**
   * Token签发时间 (Issued At)
   * 
   * Unix时间戳(秒)
   * JwtService会自动添加此字段
   */
  iat?: number;

  /**
   * Token过期时间 (Expiration Time)
   * 
   * Unix时间戳(秒)
   * JwtService会根据配置的expiresIn自动添加
   */
  exp?: number;
}
```

---

### 2. 登录DTO

**文件**: `src/modules/auth/dto/login.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

/**
 * 登录请求DTO
 * 
 * 使用class-validator进行数据验证
 * ValidationPipe会自动验证并在验证失败时返回400错误
 */
export class LoginDto {
  /**
   * 登录名
   */
  @ApiProperty({
    description: '登录名/用户名',
    example: 'koi',
    minLength: 3,
    maxLength: 50,
  })
  @IsString({ message: '登录名必须是字符串' })
  @IsNotEmpty({ message: '登录名不能为空' })
  @MinLength(3, { message: '登录名至少3个字符' })
  @MaxLength(50, { message: '登录名最多50个字符' })
  loginName: string;

  /**
   * 密码(明文)
   * 
   * 前端传输时应该已经通过HTTPS加密
   * 后端收到后会与数据库中的哈希密码进行比对
   */
  @ApiProperty({
    description: '密码',
    example: '123456',
    minLength: 6,
  })
  @IsString({ message: '密码必须是字符串' })
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码至少6个字符' })
  password: string;

  /**
   * 验证码(可选)
   * 
   * 根据系统配置决定是否必填
   * 可以在后续阶段添加图形验证码或滑块验证功能
   */
  @ApiProperty({
    description: '验证码',
    example: '1234',
    required: false,
  })
  @IsString({ message: '验证码必须是字符串' })
  securityCode?: string;
}
```

**文件**: `src/modules/auth/dto/login-response.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';

/**
 * 登录响应DTO
 * 
 * 返回给前端的登录结果
 */
export class LoginResponseDto {
  /**
   * JWT访问令牌
   * 
   * 前端需要保存此token(通常存储在localStorage或sessionStorage)
   * 后续请求时在Authorization请求头中携带
   */
  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImxvZ2luTmFtZSI6ImtvaS...',
  })
  tokenValue: string;

  /**
   * Token类型
   * 
   * 固定为'Bearer',这是OAuth 2.0标准
   */
  @ApiProperty({
    description: 'Token类型',
    example: 'Bearer',
  })
  tokenType: string;

  /**
   * Token过期时间(秒)
   * 
   * 前端可以使用此值来判断token是否即将过期
   * 并在过期前提示用户重新登录
   */
  @ApiProperty({
    description: 'Token过期时间(秒)',
    example: 3600,
  })
  expiresIn: number;
}
```

---

### 3. JWT策略(核心组件)

**文件**: `src/modules/auth/strategies/jwt.strategy.ts`

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserService } from '../../user/user.service';

/**
 * JWT认证策略
 * 
 * 这是整个JWT认证系统的核心组件
 * 
 * 工作原理:
 * 1. 当请求到达被@UseGuards(JwtAuthGuard)保护的路由时
 * 2. AuthGuard('jwt')会触发这个Strategy
 * 3. Strategy从请求头中提取token
 * 4. 验证token的签名和有效期
 * 5. 如果有效,调用validate()方法处理载荷
 * 6. validate()的返回值会被注入到request.user
 * 
 * Passport会自动处理token提取和验证,我们只需要:
 * - 在构造函数中配置验证参数
 * - 在validate()方法中处理验证通过后的逻辑
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    // 调用父类构造函数,配置JWT验证参数
    super({
      /**
       * jwtFromRequest: 指定如何从请求中提取JWT token
       * 
       * ExtractJwt.fromAuthHeaderAsBearerToken() 表示:
       * 从Authorization请求头中提取token
       * 格式: Authorization: Bearer <token>
       * 
       * 其他选项:
       * - fromHeader(header_name): 从自定义请求头提取
       * - fromBodyField(field_name): 从请求体字段提取
       * - fromUrlQueryParameter(param_name): 从URL参数提取
       */
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      /**
       * ignoreExpiration: 是否忽略token过期
       * 
       * false(推荐): 过期的token会被拒绝,抛出TokenExpiredError
       * true(不安全): 即使token过期也会被接受
       * 
       * 生产环境必须设为false以确保安全性
       */
      ignoreExpiration: false,
      
      /**
       * secretOrKey: JWT签名密钥
       * 
       * 必须与生成token时使用的密钥完全一致
       * 推荐做法:
       * 1. 使用强随机密钥(至少32字符)
       * 2. 从环境变量读取,不要硬编码
       * 3. 生产环境和开发环境使用不同的密钥
       * 
       * 生成强密钥:
       * node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
       */
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key-change-in-production',
    });
  }

  /**
   * JWT载荷验证方法
   * 
   * 这个方法在JWT token签名验证通过后自动调用
   * 
   * 执行时机:
   * - Token签名正确 ✓
   * - Token未过期 ✓
   * - 此时Passport已经解码了JWT载荷
   * 
   * 作用:
   * 1. 对载荷数据进行业务级别的验证
   * 2. 根据载荷信息查询完整的用户信息
   * 3. 返回的对象会被注入到request.user
   * 
   * @param payload - JWT解码后的载荷数据
   * @returns 用户信息对象(会被注入到request.user)
   * @throws UnauthorizedException - 如果验证失败
   */
  async validate(payload: JwtPayload) {
    /**
     * 1. 从载荷中提取用户ID
     * 
     * payload.sub 是JWT标准字段,表示token的主体(用户ID)
     */
    const userId = payload.sub;
    
    /**
     * 2. 根据用户ID查询用户信息
     * 
     * 为什么要查询数据库?
     * - Token可能是旧的,用户信息可能已更新
     * - 用户可能已被删除或禁用
     * - 需要获取用户的最新角色和权限
     */
    const user = await this.userService.findOne(userId);
    
    /**
     * 3. 验证用户是否存在
     * 
     * 如果用户不存在,抛出未授权异常
     * 这会返回401状态码给前端
     */
    if (!user) {
      throw new UnauthorizedException('用户不存在或已被删除');
    }

    /**
     * 4. 可选的额外验证
     * 
     * 根据业务需求添加更多验证逻辑
     */
    // 示例: 检查用户状态
    // if (user.status === '1') {
    //   throw new UnauthorizedException('用户已被禁用');
    // }
    
    // 示例: 检查用户角色
    // if (!user.roles || user.roles.length === 0) {
    //   throw new UnauthorizedException('用户未分配角色');
    // }
    
    // 示例: 验证token版本(用于强制登出功能)
    // if (user.tokenVersion !== payload.tokenVersion) {
    //   throw new UnauthorizedException('Token已失效,请重新登录');
    // }

    /**
     * 5. 返回用户信息
     * 
     * 返回的对象会被Passport注入到request.user
     * 在控制器中可以通过 @Req() req 或 @CurrentUser() 装饰器获取
     * 
     * 注意: 不要返回敏感信息(如密码)
     */
    return {
      userId: user.id,
      username: user.username,
      loginName: payload.loginName,
      // 可以添加更多字段,如角色、权限等
      // roles: user.roles,
      // permissions: user.permissions,
    };
  }
}
```

---

### 4. JWT认证守卫

**文件**: `src/modules/auth/guards/jwt-auth.guard.ts`

```typescript
import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * JWT认证守卫
 * 
 * 继承自@nestjs/passport提供的AuthGuard
 * 用于保护需要认证的路由
 * 
 * 使用方式:
 * 
 * 1. 保护单个路由:
 *    @Get('profile')
 *    @UseGuards(JwtAuthGuard)
 *    getProfile() { ... }
 * 
 * 2. 保护整个控制器:
 *    @Controller('users')
 *    @UseGuards(JwtAuthGuard)
 *    export class UserController { ... }
 * 
 * 3. 全局保护(不推荐,因为登录接口也会被保护):
 *    app.useGlobalGuards(new JwtAuthGuard());
 * 
 * 工作流程:
 * 1. 请求到达路由 → Guard被触发
 * 2. canActivate()方法被调用
 * 3. 内部触发Passport的JWT验证流程
 * 4. 调用JwtStrategy.validate()
 * 5. 验证成功 → 继续处理请求
 * 6. 验证失败 → 抛出UnauthorizedException(401)
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * 判断请求是否可以通过守卫
   * 
   * 这个方法通常不需要重写,直接使用父类的实现即可
   * 只有在需要自定义验证逻辑时才重写
   * 
   * @param context - 执行上下文,包含请求、响应、处理器等信息
   * @returns boolean | Promise<boolean> | Observable<boolean>
   */
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    /**
     * 调用父类的canActivate方法
     * 
     * 父类会:
     * 1. 从请求中提取JWT token
     * 2. 调用JwtStrategy进行验证
     * 3. 将验证结果返回
     */
    return super.canActivate(context);
  }

  /**
   * 处理认证请求的结果
   * 
   * 这个方法在Passport验证完成后被调用
   * 可以在这里自定义错误消息或添加额外的验证逻辑
   * 
   * @param err - Passport验证过程中产生的错误
   * @param user - JwtStrategy.validate()返回的用户信息
   * @param info - 额外的错误信息(如TokenExpiredError)
   * @returns 用户信息(会被注入到request.user)
   * @throws UnauthorizedException - 认证失败
   */
  handleRequest(err: any, user: any, info: any) {
    /**
     * 错误处理
     * 
     * err: Strategy中抛出的异常
     * info: Passport-jwt提供的错误信息
     *   - TokenExpiredError: token过期
     *   - JsonWebTokenError: token格式错误
     *   - NotBeforeError: token还未生效
     */
    
    // 如果有错误或用户不存在,抛出未授权异常
    if (err || !user) {
      // 可以根据不同的错误类型返回不同的消息
      let message = '身份验证失败,请重新登录';
      
      if (info?.name === 'TokenExpiredError') {
        message = '登录已过期,请重新登录';
      } else if (info?.name === 'JsonWebTokenError') {
        message = '无效的token';
      }
      
      throw err || new UnauthorizedException(message);
    }
    
    /**
     * 返回用户信息
     * 
     * 这个对象会被注入到request.user
     * 在控制器中可以通过以下方式获取:
     * - @Req() req: Request → req.user
     * - @CurrentUser() user → user (需要自定义装饰器)
     */
    return user;
  }
}
```

---

### 5. 认证服务

**文件**: `src/modules/auth/auth.service.ts`

```typescript
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import * as bcrypt from 'bcrypt';

/**
 * 认证服务
 * 
 * 处理所有认证相关的业务逻辑
 */
@Injectable()
export class AuthService {
  /**
   * 日志记录器
   * 
   * 用于记录认证相关的操作日志
   * 便于调试和安全审计
   */
  private readonly logger = new Logger(AuthService.name);

  constructor(
    /**
     * UserService: 用户服务
     * 用于查询和验证用户信息
     */
    private readonly userService: UserService,
    
    /**
     * JwtService: JWT服务
     * 
     * 由@nestjs/jwt提供,用于:
     * - sign(): 生成JWT token
     * - verify(): 验证JWT token
     * - decode(): 解码JWT token(不验证签名)
     */
    private readonly jwtService: JwtService,
  ) {}

  /**
   * 用户登录
   * 
   * 完整的登录流程:
   * 1. 验证用户名和密码
   * 2. 验证验证码(如果需要)
   * 3. 生成JWT token
   * 4. 记录登录日志
   * 5. 返回token给前端
   * 
   * @param loginDto - 登录信息(用户名、密码、验证码)
   * @returns 包含JWT token的登录响应
   * @throws UnauthorizedException - 用户名或密码错误
   */
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    this.logger.log(`用户尝试登录: ${loginDto.loginName}`);

    /**
     * 1. 验证用户名和密码
     */
    const user = await this.validateUser(
      loginDto.loginName,
      loginDto.password,
    );

    if (!user) {
      // 记录登录失败日志
      this.logger.warn(`登录失败: 用户名或密码错误 - ${loginDto.loginName}`);
      
      // 抛出未授权异常
      // 注意: 错误消息不要区分是用户名错误还是密码错误
      // 这可以防止攻击者通过错误消息判断用户名是否存在
      throw new UnauthorizedException('用户名或密码错误');
    }

    /**
     * 2. 验证验证码(可选)
     * 
     * 如果系统启用了验证码功能,在这里添加验证逻辑
     */
    // if (loginDto.securityCode) {
    //   const isCodeValid = await this.validateSecurityCode(
    //     loginDto.securityCode,
    //     sessionId
    //   );
    //   if (!isCodeValid) {
    //     throw new UnauthorizedException('验证码错误');
    //   }
    // }

    /**
     * 3. 生成JWT token
     */
    const token = await this.generateToken(user);

    /**
     * 4. 记录登录成功日志
     */
    this.logger.log(`用户登录成功: ${user.username} (ID: ${user.id})`);
    
    // TODO: 将登录记录保存到login_log表
    // await this.loginLogService.create({
    //   loginName: user.username,
    //   ipaddr: req.ip,
    //   status: '0', // 成功
    //   msg: '登录成功',
    // });

    /**
     * 5. 返回token
     */
    return token;
  }

  /**
   * 验证用户名和密码
   * 
   * @param loginName - 登录名
   * @param password - 密码(明文)
   * @returns 用户信息(不包含密码) 或 null
   */
  async validateUser(loginName: string, password: string): Promise<any> {
    /**
     * 1. 根据登录名查询用户
     * 
     * 注意: 需要在UserService中实现findByUsername方法
     */
    const user = await this.userService.findByUsername(loginName);

    // 用户不存在
    if (!user) {
      return null;
    }

    /**
     * 2. 比对密码
     * 
     * bcrypt.compare(明文密码, 哈希密码)
     * 
     * bcrypt会:
     * 1. 从哈希密码中提取salt
     * 2. 使用相同的salt对明文密码进行哈希
     * 3. 比对两个哈希值是否一致
     * 
     * 这个过程很安全,因为:
     * - 无法从哈希值还原原密码
     * - 每个密码的salt都不同
     * - 计算成本高,难以暴力破解
     */
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // 密码错误
    if (!isPasswordValid) {
      return null;
    }

    /**
     * 3. 返回用户信息(排除密码字段)
     * 
     * 使用ES6解构赋值,将password排除
     * const { password: _, ...result } = user;
     * _: 下划线表示这是一个不使用的变量
     * ...result: 剩余的所有属性
     */
    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 生成JWT token
   * 
   * @param user - 用户信息
   * @returns 登录响应DTO,包含token和过期时间
   */
  async generateToken(user: any): Promise<LoginResponseDto> {
    /**
     * 1. 构建JWT载荷
     * 
     * 载荷中只存储必要的用户标识信息
     * 不要存储敏感数据(密码、信用卡号等)
     * 因为JWT的载荷是Base64编码,任何人都可以解码查看
     */
    const payload: JwtPayload = {
      sub: user.id,              // sub(subject): JWT标准字段,表示用户ID
      loginName: user.username,  // 用户名,用于显示和日志
      // 可以添加更多字段,但要注意不要过大
      // role: user.role,
      // deptId: user.deptId,
    };

    /**
     * 2. 使用JwtService生成token
     * 
     * JwtService.sign()会:
     * 1. 将载荷进行JSON序列化
     * 2. 使用Base64Url编码载荷
     * 3. 添加header(算法和类型)
     * 4. 使用配置的secret进行HMAC-SHA256签名
     * 5. 将header.payload.signature组合成最终的token
     * 
     * 同时会自动添加:
     * - iat(Issued At): 签发时间
     * - exp(Expiration Time): 过期时间(根据expiresIn配置)
     */
    const accessToken = this.jwtService.sign(payload);

    /**
     * 3. 返回登录响应
     * 
     * expiresIn应该与JwtModule配置的expiresIn一致
     */
    return {
      tokenValue: accessToken,
      tokenType: 'Bearer',        // OAuth 2.0标准
      expiresIn: 3600,            // 1小时(秒)
    };
  }

  /**
   * 获取登录用户信息
   * 
   * 根据用户ID获取完整的用户信息
   * 包括用户基本信息、角色、权限等
   * 
   * @param userId - 用户ID(从JWT token中提取)
   * @returns 用户完整信息
   * @throws UnauthorizedException - 用户不存在
   */
  async getLoginUserInfo(userId: number) {
    /**
     * 查询用户信息
     */
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    /**
     * 返回用户信息
     * 
     * TODO: 这里需要根据实际业务查询:
     * 1. 用户的角色列表
     * 2. 用户的按钮权限
     * 3. 用户的数据权限
     * 
     * 目前返回模拟数据,后续实现Role和Permission模块后再完善
     */
    return {
      user: {
        userId: user.id,
        loginName: user.username,
        nickname: user.username, // 暂时使用username
        sex: '1',
        avatar: '',
      },
      roles: ['USER'],            // TODO: 从用户角色关联表查询
      buttons: [],                // TODO: 从角色权限关联表查询
      permissions: '*',           // TODO: 根据实际权限配置
    };
  }

  /**
   * 密码加密工具方法
   * 
   * 用于创建用户时加密密码
   * 
   * @param password - 明文密码
   * @returns 加密后的密码哈希
   */
  async hashPassword(password: string): Promise<string> {
    /**
     * bcrypt.hash(明文密码, cost factor)
     * 
     * cost factor(盐值轮数):
     * - 10: 推荐值,平衡安全性和性能
     * - 12: 更安全但更慢
     * - 8: 更快但不够安全
     * 
     * 每增加1,计算时间翻倍
     */
    return bcrypt.hash(password, 10);
  }
}
```

---

### 6. 更新UserService

**文件**: `src/modules/user/user.service.ts` (添加方法)

```typescript
/**
 * 根据用户名查找用户
 * 
 * 用于登录时验证用户名和密码
 * 
 * @param username - 用户名
 * @returns 用户实体(包含密码) 或 null
 */
async findByUsername(username: string): Promise<User | null> {
  return this.userRepository.findOne({
    where: { username },
    // 注意: 这里需要查询密码字段用于验证
    // 如果User实体中设置了{ select: false },需要显式指定
    // select: ['id', 'username', 'password', 'createdAt', 'updatedAt'],
  });
}
```

---

## 📦 下一步: 创建认证控制器和模块

请查看 **JWT_AUTH_GUIDE_PART3.md** 了解如何整合所有组件。

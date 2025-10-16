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
 * 负责处理用户登录、token生成等认证相关业务逻辑
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * 用户登录
   * 
   * @param loginDto - 登录信息
   * @returns 包含JWT token的登录响应
   * @throws UnauthorizedException - 用户名或密码错误
   */
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    this.logger.log(`用户尝试登录: ${loginDto.loginName}`);

    const user = await this.validateUser(
      loginDto.loginName,
      loginDto.password,
    );

    if (!user) {
      this.logger.warn(`登录失败: 用户名或密码错误 - ${loginDto.loginName}`);
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = await this.generateToken(user);

    this.logger.log(`用户登录成功: ${user.username} (ID: ${user.id})`);

    return token;
  }

  /**
   * 验证用户名和密码
   * 
   * @param loginName - 登录名
   * @param password - 密码(明文)
   * @returns 用户信息或null
   */
  async validateUser(loginName: string, password: string): Promise<any> {
    const user = await this.userService.findByUsername(loginName);

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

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
    const payload: JwtPayload = {
      sub: user.id,
      loginName: user.username,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      tokenValue: accessToken,
      tokenType: 'Bearer',
      expiresIn: 3600,
    };
  }

  /**
   * 获取登录用户信息
   * 
   * @param userId - 用户ID(从JWT token中提取)
   * @returns 用户完整信息
   */
  async getLoginUserInfo(userId: number) {
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    return {
      user: {
        userId: user.id,
        loginName: user.username,
        nickname: user.username,
        sex: '1',
        avatar: '',
      },
      roles: ['USER'],
      buttons: [],
      permissions: '*',
    };
  }

  /**
   * 密码加密工具方法
   * 
   * @param password - 明文密码
   * @returns 加密后的密码哈希
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }
}

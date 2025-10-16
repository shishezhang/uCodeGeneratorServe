import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserService } from '../../user/user.service';

/**
 * JWT认证策略
 * 
 * 继承自PassportStrategy,使用passport-jwt的Strategy
 * 这是NestJS官方推荐的JWT认证实现方式
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key-change-in-production',
    });
  }

  async validate(payload: JwtPayload) {
    const userId = payload.sub;
    const user = await this.userService.findOne(userId);
    
    if (!user) {
      throw new UnauthorizedException('用户不存在或已被删除');
    }

    return {
      userId: user.id,
      username: user.username,
      loginName: payload.loginName,
    };
  }
}

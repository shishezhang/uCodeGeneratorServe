import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * JWT认证守卫
 * 
 * 继承自@nestjs/passport提供的AuthGuard
 * 用于保护需要认证的路由
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      let message = '身份验证失败,请重新登录';
      
      if (info?.name === 'TokenExpiredError') {
        message = '登录已过期,请重新登录';
      } else if (info?.name === 'JsonWebTokenError') {
        message = '无效的token';
      }
      
      throw err || new UnauthorizedException(message);
    }
    
    return user;
  }
}

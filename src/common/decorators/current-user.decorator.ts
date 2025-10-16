import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * 当前用户装饰器
 * 
 * 用于从请求对象中提取当前登录用户信息
 * 
 * 使用方式:
 * ```typescript
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * getProfile(@CurrentUser() user) {
 *   return user;
 * }
 * 
 * // 或者只提取用户ID
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * getProfile(@CurrentUser('userId') userId: number) {
 *   return userId;
 * }
 * ```
 * 
 * 注意:
 * - 必须在使用JwtAuthGuard保护的路由中使用
 * - user对象是由JwtStrategy.validate()方法返回的
 */
export const CurrentUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // 如果指定了字段名,返回该字段的值
    // 例如: @CurrentUser('userId') 返回 user.userId
    return data ? user?.[data] : user;
  },
);

/**
 * JWT载荷接口
 * 
 * 定义存储在JWT token中的用户信息
 * 
 * 注意: 不要在JWT中存储敏感信息(如密码),因为JWT是可解码的
 */
export interface JwtPayload {
  /**
   * 用户ID
   * 用于唯一标识用户
   */
  sub: number;

  /**
   * 登录名/用户名
   * 用于显示和识别用户
   */
  loginName: string;

  /**
   * Token签发时间
   * Unix时间戳(秒)
   */
  iat?: number;

  /**
   * Token过期时间
   * Unix时间戳(秒)
   */
  exp?: number;
}

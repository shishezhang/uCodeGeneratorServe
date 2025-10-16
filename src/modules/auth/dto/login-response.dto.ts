import { ApiProperty } from '@nestjs/swagger';

/**
 * 登录响应DTO
 * 
 * 返回给前端的登录结果数据
 */
export class LoginResponseDto {
  /**
   * JWT访问令牌
   * 前端需要在后续请求的Authorization头中携带此token
   * 格式: Bearer <token>
   */
  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  tokenValue: string;

  /**
   * Token类型
   * 默认为Bearer
   */
  @ApiProperty({
    description: 'Token类型',
    example: 'Bearer',
  })
  tokenType: string;

  /**
   * Token过期时间(秒)
   * 例如: 3600 表示1小时后过期
   */
  @ApiProperty({
    description: 'Token过期时间(秒)',
    example: 3600,
  })
  expiresIn: number;
}

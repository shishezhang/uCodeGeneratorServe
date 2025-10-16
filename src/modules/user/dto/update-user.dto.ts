import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

/**
 * 更新用户数据传输对象(DTO)
 * 用于接收和验证更新用户的请求数据
 * 所有字段都是可选的，支持部分更新
 */
export class UpdateUserDto {
  /**
   * 用户名
   * 可选，如果提供则长度3-50个字符
   */
  @ApiPropertyOptional({
    description: 'Username',
    example: 'john_doe',
    minLength: 3,
    maxLength: 50,
  })
  @IsString()        // 必须是字符串类型
  @IsOptional()      // 可选字段
  @MinLength(3)      // 最小长度3
  @MaxLength(50)     // 最大长度50
  username?: string;

  /**
   * 密码
   * 可选，如果提供则最小长度6个字符
   */
  @ApiPropertyOptional({
    description: 'Password',
    example: 'password123',
    minLength: 6,
  })
  @IsString()        // 必须是字符串类型
  @IsOptional()      // 可选字段
  @MinLength(6)      // 最小长度6
  password?: string;
}

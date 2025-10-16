import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

/**
 * 登录请求DTO
 * 
 * 用于接收和验证登录请求数据
 */
export class LoginDto {
  /**
   * 登录名
   * 必填,长度3-50个字符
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
   * 密码
   * 必填,最小长度6个字符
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
   * 如果系统启用验证码,则必填
   */
  @ApiProperty({
    description: '验证码',
    example: '1234',
    required: false,
  })
  @IsString({ message: '验证码必须是字符串' })
  securityCode?: string;
}

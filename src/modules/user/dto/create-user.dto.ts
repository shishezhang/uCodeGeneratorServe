import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

/**
 * 创建用户数据传输对象(DTO)
 * 用于接收和验证创建用户的请求数据
 * 使用 class-validator 装饰器进行数据验证
 */
export class CreateUserDto {
  /**
   * 用户名
   * 必填，长度3-50个字符
   */
  @ApiProperty({
    description: 'Username',
    example: 'john_doe',
    minLength: 3,
    maxLength: 50,
  })
  @IsString()        // 必须是字符串类型
  @IsNotEmpty()      // 不能为空
  @MinLength(3)      // 最小长度3
  @MaxLength(50)     // 最大长度50
  username: string;

  /**
   * 密码
   * 必填，最小长度6个字符
   */
  @ApiProperty({
    description: 'Password',
    example: 'password123',
    minLength: 6,
  })
  @IsString()        // 必须是字符串类型
  @IsNotEmpty()      // 不能为空
  @MinLength(6)      // 最小长度6
  password: string;
}

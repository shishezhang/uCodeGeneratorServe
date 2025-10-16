import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional, IsIn } from 'class-validator';

/**
 * 创建角色数据传输对象(DTO)
 * 用于接收和验证创建角色的请求数据
 */
export class CreateRoleDto {
  @ApiProperty({
    description: 'Role name',
    example: 'admin',
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @ApiProperty({
    description: 'Role description',
    example: 'Administrator role with full permissions',
    required: false,
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  description?: string;

  @ApiProperty({
    description: 'Role status',
    example: 'active',
    enum: ['active', 'inactive'],
    default: 'active',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsIn(['active', 'inactive'])
  status?: string;
}

import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateDataSourceDto {
  @ApiProperty({ description: '数据源名称', example: '本地MySQL' })
  @IsString()
  @IsNotEmpty({ message: '数据源名称不能为空' })
  name: string

  @ApiProperty({ description: '数据库类型', enum: ['mysql', 'postgresql'], example: 'mysql' })
  @IsEnum(['mysql', 'postgresql'], { message: '数据库类型只能是mysql或postgresql' })
  type: string

  @ApiProperty({ description: '主机地址', example: 'localhost' })
  @IsString()
  @IsNotEmpty({ message: '主机地址不能为空' })
  host: string

  @ApiProperty({ description: '端口号', example: 3306 })
  @IsNumber({}, { message: '端口号必须是数字' })
  port: number

  @ApiProperty({ description: '数据库名', example: 'test_db' })
  @IsString()
  @IsNotEmpty({ message: '数据库名不能为空' })
  database: string

  @ApiProperty({ description: '用户名', example: 'root' })
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  username: string

  @ApiProperty({ description: '密码', example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  password: string

  @ApiProperty({ description: '状态', example: 1, required: false })
  @IsNumber()
  @IsOptional()
  status?: number
}

import { ApiProperty } from '@nestjs/swagger'
import { ArrayMinSize, IsArray, IsBoolean, IsNumber, IsObject, IsOptional, IsString } from 'class-validator'

export class GenerateOptionsDto {
  @ApiProperty({ description: '生成Entity', example: true })
  @IsBoolean()
  generateEntity: boolean

  @ApiProperty({ description: '生成Service', example: true })
  @IsBoolean()
  generateService: boolean

  @ApiProperty({ description: '生成Controller', example: true })
  @IsBoolean()
  generateController: boolean

  @ApiProperty({ description: '生成Vue组件', example: true })
  @IsBoolean()
  generateVue: boolean

  @ApiProperty({ description: '生成API接口', example: true })
  @IsBoolean()
  generateApi: boolean

  @ApiProperty({ description: '生成DTO', example: true })
  @IsBoolean()
  generateDto: boolean

  @ApiProperty({ description: '是否覆盖已存在文件', example: false })
  @IsBoolean()
  overwrite: boolean
}

export class FieldConfigDto {
  @ApiProperty({ description: '字段名' })
  @IsString()
  columnName: string

  @ApiProperty({ description: '属性名' })
  @IsString()
  propertyName: string

  @ApiProperty({ description: 'TypeScript类型' })
  @IsString()
  tsType: string

  @ApiProperty({ description: '是否必填' })
  @IsBoolean()
  required: boolean

  @ApiProperty({ description: '是否在列表显示' })
  @IsBoolean()
  showInList: boolean

  @ApiProperty({ description: '是否作为搜索条件' })
  @IsBoolean()
  searchable: boolean
}

export class GenerateConfigDto {
  @ApiProperty({ description: '数据源ID', example: 1 })
  @IsNumber()
  dataSourceId: number

  @ApiProperty({ description: '表名列表', example: ['sys_user', 'sys_role'] })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一个表' })
  tables: string[]

  @ApiProperty({ description: '模块名称', example: 'system' })
  @IsString()
  moduleName: string

  @ApiProperty({ description: '包名', example: 'com.example', required: false })
  @IsString()
  @IsOptional()
  packageName?: string

  @ApiProperty({ description: '作者', example: 'YuXin', required: false })
  @IsString()
  @IsOptional()
  author?: string

  @ApiProperty({ description: '模板ID列表', example: [1, 2, 3] })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一个模板' })
  templateIds: number[]

  @ApiProperty({ description: '生成选项', type: GenerateOptionsDto })
  @IsObject()
  options: GenerateOptionsDto

  @ApiProperty({ description: '自定义字段配置', required: false })
  @IsObject()
  @IsOptional()
  customFields?: Record<string, FieldConfigDto>
}

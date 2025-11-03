import { ApiProperty } from '@nestjs/swagger'
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity('gen_template')
export class Template {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn()
  id: number

  @ApiProperty({ description: '模板名称' })
  @Column({ length: 100, comment: '模板名称' })
  name: string

  @ApiProperty({ description: '模板类型' })
  @Column({ length: 50, comment: '模板类型' })
  type: string

  @ApiProperty({ description: '分类' })
  @Column({ length: 50, comment: '分类' })
  category: string

  @ApiProperty({ description: '模板内容' })
  @Column({ type: 'text', comment: '模板内容' })
  content: string

  @ApiProperty({ description: '文件名规则' })
  @Column({ length: 200, name: 'file_name', comment: '文件名规则' })
  fileName: string

  @ApiProperty({ description: '文件路径规则' })
  @Column({ length: 500, name: 'file_path', comment: '文件路径规则' })
  filePath: string

  @ApiProperty({ description: '模板描述' })
  @Column({ length: 500, nullable: true, comment: '模板描述' })
  description: string

  @ApiProperty({ description: '状态' })
  @Column({ type: 'tinyint', default: 1, comment: '状态: 0-禁用 1-启用' })
  status: number

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'create_time' })
  createTime: Date

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date
}

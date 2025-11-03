import { ApiProperty } from '@nestjs/swagger'
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity('gen_datasource')
export class DataSource {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn()
  id: number

  @ApiProperty({ description: '数据源名称' })
  @Column({ length: 100, comment: '数据源名称' })
  name: string

  @ApiProperty({ description: '数据库类型' })
  @Column({ length: 20, default: 'mysql', comment: '数据库类型' })
  type: string

  @ApiProperty({ description: '主机地址' })
  @Column({ length: 200, comment: '主机地址' })
  host: string

  @ApiProperty({ description: '端口号' })
  @Column({ comment: '端口号' })
  port: number

  @ApiProperty({ description: '数据库名' })
  @Column({ length: 100, comment: '数据库名' })
  database: string

  @ApiProperty({ description: '用户名' })
  @Column({ length: 100, comment: '用户名' })
  username: string

  @ApiProperty({ description: '密码' })
  @Column({ length: 500, comment: '密码', select: false })
  password: string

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

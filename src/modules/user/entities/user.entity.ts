import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * 用户实体类
 * 对应数据库中的 users 表
 * 使用 TypeORM 装饰器定义表结构和字段映射
 */
@Entity('users')  // 指定数据库表名为 'users'
export class User {
  /**
   * 用户ID - 主键
   * 自动递增
   */
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  @PrimaryGeneratedColumn()  // 主键，自动生成
  id: number;

  /**
   * 用户名
   * 唯一约束，最大长度50
   */
  @ApiProperty({
    description: 'Username',
    example: 'john_doe',
  })
  @Column({ type: 'varchar', length: 50, unique: true })  // 字符串类型，唯一索引
  username: string;

  /**
   * 密码（加密后）
   * 最大长度255，用于存储加密后的密码
   */
  @ApiProperty({
    description: 'Password (hashed)',
    example: '$2b$10$...',
  })
  @Column({ type: 'varchar', length: 255 })
  password: string;

  /**
   * 创建时间
   * 自动设置为记录创建时的时间戳
   */
  @ApiProperty({
    description: 'Created at timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  @CreateDateColumn({ name: 'created_at' })  // 自动设置创建时间
  createdAt: Date;

  /**
   * 更新时间
   * 自动更新为记录最后修改的时间戳
   */
  @ApiProperty({
    description: 'Updated at timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })  // 自动更新修改时间
  updatedAt: Date;
}

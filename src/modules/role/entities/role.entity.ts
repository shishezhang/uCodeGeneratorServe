import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * 角色实体类
 * 对应数据库中的 roles 表
 * 用于定义系统中的角色信息
 */
@Entity('roles')  // 指定数据库表名为 'roles'
export class Role {
  /**
   * 角色ID - 主键
   * 自动递增
   */
  @ApiProperty({
    description: 'Role ID',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * 角色名称
   * 唯一约束，最大长度50
   */
  @ApiProperty({
    description: 'Role name',
    example: 'admin',
  })
  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  /**
   * 角色描述
   * 可选字段，最大长度255
   */
  @ApiProperty({
    description: 'Role description',
    example: 'Administrator role with full permissions',
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  /**
   * 角色状态
   * active(激活) / inactive(停用)
   * 默认为 active
   */
  @ApiProperty({
    description: 'Role status (active/inactive)',
    example: 'active',
  })
  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  /**
   * 创建时间
   * 自动设置为记录创建时的时间戳
   */
  @ApiProperty({
    description: 'Created at timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  /**
   * 更新时间
   * 自动更新为记录最后修改的时间戳
   */
  @ApiProperty({
    description: 'Updated at timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

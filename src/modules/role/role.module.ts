import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { Role } from './entities/role.entity';

/**
 * 角色模块
 * 封装角色相关的所有功能
 * 包括控制器、服务和实体
 */
@Module({
  imports: [TypeOrmModule.forFeature([Role])],  // 注册 Role 实体到 TypeORM
  controllers: [RoleController],                // 注册角色控制器
  providers: [RoleService],                     // 注册角色服务
  exports: [RoleService],                       // 导出角色服务供其他模块使用
})
export class RoleModule {}

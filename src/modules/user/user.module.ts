import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User } from './entities/user.entity';

/**
 * 用户模块
 * 封装用户相关的所有功能
 * 包括控制器、服务和实体
 */
@Module({
  imports: [TypeOrmModule.forFeature([User])],  // 注册 User 实体到 TypeORM
  controllers: [UserController],                // 注册用户控制器
  providers: [UserService],                     // 注册用户服务
  exports: [UserService],                       // 导出用户服务供其他模块使用
})
export class UserModule {}

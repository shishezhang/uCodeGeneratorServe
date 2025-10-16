import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { UserModule } from './modules/user/user.module';
import { User } from './modules/user/entities/user.entity';
import { RoleModule } from './modules/role/role.module';
import { Role } from './modules/role/entities/role.entity';
import { AuthModule } from './modules/auth/auth.module';

/**
 * 应用根模块
 * 负责整合所有功能模块和配置数据库连接
 */
@Module({
  imports: [
    // 配置模块 - 加载环境变量
    // isGlobal: true 使配置在整个应用中全局可用
    NestConfigModule.forRoot({
      isGlobal: true,
    }),
    
    // TypeORM 数据库配置
    TypeOrmModule.forRoot({
      type: 'mysql',                                              // 数据库类型
      host: process.env.DB_HOST || '47.107.80.151',              // 数据库主机地址
      port: parseInt(process.env.DB_PORT || '3306', 10),         // 数据库端口
      username: process.env.DB_USERNAME || 'uCodeGener',         // 数据库用户名
      password: process.env.DB_PASSWORD || '',                   // 数据库密码
      database: process.env.DB_DATABASE || 'ucodegener',         // 数据库名称
      entities: [User, Role],                                    // 注册所有实体
      synchronize: process.env.NODE_ENV === 'development',       // 开发环境自动同步表结构(生产环境应设为 false)
      logging: process.env.NODE_ENV === 'development',           // 开发环境启用 SQL 日志
    }),
    
    // 自定义配置模块
    ConfigModule,
    
    // 业务功能模块
    UserModule,    // 用户管理模块
    RoleModule,    // 角色管理模块
    AuthModule,    // 认证模块
  ],
  controllers: [AppController],  // 根控制器
  providers: [AppService],       // 根服务
})
export class AppModule {}

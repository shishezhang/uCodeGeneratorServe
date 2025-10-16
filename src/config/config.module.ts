import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import configuration from './configuration';

/**
 * 配置模块
 * 封装 NestJS ConfigModule 的配置
 * 负责加载环境变量和配置文件
 */
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,           // 使配置在整个应用中全局可用
      load: [configuration],    // 加载自定义配置工厂函数
      envFilePath: '.env',      // 指定环境变量文件路径
    }),
  ],
})
export class ConfigModule {}

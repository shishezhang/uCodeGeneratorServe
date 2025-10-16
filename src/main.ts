import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

/**
 * 应用启动函数
 * 负责创建 NestJS 应用实例并进行全局配置
 */
async function bootstrap() {
  // 创建日志记录器
  const logger = new Logger('Bootstrap');
  
  // 创建 NestJS 应用实例
  const app = await NestFactory.create(AppModule);

  // 设置全局路由前缀为 'api'
  // 所有路由将以 /api 开头，例如: /api/users, /api/roles
  app.setGlobalPrefix('api');

  // 配置全局验证管道
  // 用于自动验证所有传入的请求数据
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,              // 自动删除未在 DTO 中定义的属性
      forbidNonWhitelisted: true,   // 如果存在未定义的属性，抛出错误
      transform: true,              // 自动将请求数据转换为 DTO 类型
      transformOptions: {
        enableImplicitConversion: true,  // 启用隐式类型转换
      },
    }),
  );

  // 配置全局异常过滤器
  // 统一处理所有未捕获的异常，返回标准化的错误响应
  app.useGlobalFilters(new HttpExceptionFilter());

  // 配置全局响应拦截器
  // 将所有响应统一包装成 { status, msg, data } 格式
  app.useGlobalInterceptors(new TransformInterceptor());

  // 配置 Swagger API 文档
  const config = new DocumentBuilder()
    .setTitle('uCode Generator API')                      // API 文档标题
    .setDescription('RESTful API for uCode Generator')    // API 文档描述
    .setVersion('1.0')                                    // API 版本
    .addBearerAuth()                                      // 添加 Bearer Token 认证支持
    .addTag('users')                                      // 添加用户模块标签
    .addTag('roles')                                      // 添加角色模块标签
    .build();
  const document = SwaggerModule.createDocument(app, config);
  // 在 /api-docs 路径下提供 Swagger UI
  SwaggerModule.setup('api-docs', app, document);

  // 从环境变量获取端口号，默认为 3000
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  
  // 输出应用启动信息
  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/api-docs`);
}

// 启动应用
bootstrap();

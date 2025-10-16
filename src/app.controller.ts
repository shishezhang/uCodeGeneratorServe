import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * 应用根控制器
 * 处理应用根路径的请求
 * 路由前缀: /api (由 main.ts 中的全局前缀设置)
 */
@Controller()
export class AppController {
  /**
   * 构造函数
   * 注入 AppService
   */
  constructor(private readonly appService: AppService) {}

  /**
   * 根路径处理方法
   * GET /api
   * @returns 欢迎消息
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

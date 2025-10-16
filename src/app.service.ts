import { Injectable } from '@nestjs/common';

/**
 * 应用根服务
 * 提供应用级别的基础服务
 */
@Injectable()
export class AppService {
  /**
   * 获取欢迎消息
   * @returns 欢迎字符串
   */
  getHello(): string {
    return 'Hello World!';
  }
}

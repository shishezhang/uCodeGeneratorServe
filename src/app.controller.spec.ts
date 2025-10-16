import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

/**
 * AppController 单元测试
 * 测试应用根控制器的功能
 */
describe('AppController', () => {
  let appController: AppController;

  /**
   * 每个测试用例执行前的准备工作
   * 创建测试模块并获取控制器实例
   */
  beforeEach(async () => {
    // 创建测试模块
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],  // 注册要测试的控制器
      providers: [AppService],       // 注册依赖的服务
    }).compile();

    // 获取控制器实例
    appController = app.get<AppController>(AppController);
  });

  /**
   * 测试根路径处理方法
   */
  describe('root', () => {
    /**
     * 测试 getHello 方法是否返回正确的欢迎消息
     */
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});

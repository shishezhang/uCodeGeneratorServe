import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * 全局HTTP异常过滤器
 * 捕获所有未处理的异常并返回统一格式的错误响应
 * 同时记录错误日志
 */
@Catch()  // 捕获所有类型的异常
export class HttpExceptionFilter implements ExceptionFilter {
  // 日志记录器
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * 异常处理方法
   * @param exception - 捕获到的异常
   * @param host - 参数宿主对象，用于获取请求和响应对象
   */
  catch(exception: unknown, host: ArgumentsHost) {
    // 获取HTTP上下文
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // 默认状态码和错误消息
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    // 判断异常类型并提取状态码和消息
    if (exception instanceof HttpException) {
      // HTTP异常（如NotFoundException, BadRequestException等）
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || exception.message;
    } else if (exception instanceof Error) {
      // 普通Error对象
      message = exception.message;
    }

    // 构建统一的错误响应格式
    const errorResponse = {
      statusCode: status,              // HTTP状态码
      timestamp: new Date().toISOString(),  // 错误发生时间
      path: request.url,               // 请求路径
      method: request.method,          // 请求方法
      message,                         // 错误消息
    };

    // 记录错误日志
    this.logger.error(
      `${request.method} ${request.url}`,
      JSON.stringify(errorResponse),
    );

    // 返回错误响应
    response.status(status).json(errorResponse);
  }
}

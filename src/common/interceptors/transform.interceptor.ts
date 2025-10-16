import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CommonResponseDto } from '../dto/common-response.dto';

/**
 * 响应转换拦截器
 * 
 * 将所有控制器的返回值统一包装成CommonResponseDto格式
 * 
 * 工作原理:
 * 1. 拦截控制器方法的返回值
 * 2. 如果已经是CommonResponseDto格式,直接返回
 * 3. 如果不是,包装成{ status: 200, msg: '操作成功', data: 返回值 }
 * 
 * 使用方式:
 * 1. 全局注册(推荐): app.useGlobalInterceptors(new TransformInterceptor())
 * 2. 控制器级别: @UseInterceptors(TransformInterceptor)
 * 3. 方法级别: @UseInterceptors(TransformInterceptor)
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, CommonResponseDto<T>>
{
  /**
   * 拦截方法
   * 
   * @param context - 执行上下文
   * @param next - 调用处理器
   * @returns Observable包装的响应数据
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<CommonResponseDto<T>> {
    return next.handle().pipe(
      map((data) => {
        // 如果返回值已经是CommonResponseDto格式,直接返回
        if (data instanceof CommonResponseDto) {
          return data;
        }

        // 如果返回值已经包含status和msg字段,认为是自定义响应格式,直接返回
        if (data && typeof data === 'object' && 'status' in data && 'msg' in data) {
          return data;
        }

        // 否则包装成标准格式
        return CommonResponseDto.success(data);
      }),
    );
  }
}

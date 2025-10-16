import { ApiProperty } from '@nestjs/swagger';

/**
 * 统一响应格式DTO
 * 
 * 用于规范所有API接口的响应格式
 * 符合前端期望的数据结构: { status, msg, data }
 */
export class CommonResponseDto<T = any> {
  /**
   * 响应状态码
   * 
   * 200: 成功
   * 其他: 失败
   */
  @ApiProperty({
    description: '响应状态码',
    example: 200,
  })
  status: number;

  /**
   * 响应消息
   * 
   * 成功或失败的提示信息
   */
  @ApiProperty({
    description: '响应消息',
    example: '操作成功',
  })
  msg: string;

  /**
   * 响应数据
   * 
   * 业务数据,可以是任何类型
   */
  @ApiProperty({
    description: '响应数据',
  })
  data?: T;

  /**
   * 追踪ID(可选)
   * 
   * 用于日志追踪和问题排查
   */
  @ApiProperty({
    description: '追踪ID',
    required: false,
  })
  trackId?: string;

  constructor(status: number, msg: string, data?: T, trackId?: string) {
    this.status = status;
    this.msg = msg;
    this.data = data;
    this.trackId = trackId;
  }

  /**
   * 创建成功响应
   */
  static success<T>(data?: T, msg = '操作成功'): CommonResponseDto<T> {
    return new CommonResponseDto(200, msg, data);
  }

  /**
   * 创建失败响应
   */
  static error(msg = '操作失败', status = 500): CommonResponseDto {
    return new CommonResponseDto(status, msg);
  }
}

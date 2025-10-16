import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsInt, Min, Max } from 'class-validator';

/**
 * 分页请求DTO
 * 
 * 用于接收分页查询参数
 */
export class PaginationDto {
  /**
   * 页码
   * 
   * 从1开始,默认第1页
   */
  @ApiPropertyOptional({
    description: '页码',
    example: 1,
    default: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码最小为1' })
  @IsOptional()
  pageNo?: number = 1;

  /**
   * 每页数量
   * 
   * 默认10条,最大100条
   */
  @ApiPropertyOptional({
    description: '每页数量',
    example: 10,
    default: 10,
    minimum: 1,
    maximum: 100,
  })
  @Type(() => Number)
  @IsInt({ message: '每页数量必须是整数' })
  @Min(1, { message: '每页数量最小为1' })
  @Max(100, { message: '每页数量最大为100' })
  @IsOptional()
  pageSize?: number = 10;

  /**
   * 计算跳过的记录数
   * 
   * 用于数据库分页查询的offset
   */
  getSkip(): number {
    return ((this.pageNo || 1) - 1) * (this.pageSize || 10);
  }

  /**
   * 获取每页数量
   * 
   * 用于数据库分页查询的limit
   */
  getTake(): number {
    return this.pageSize || 10;
  }
}

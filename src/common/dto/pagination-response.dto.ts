import { ApiProperty } from '@nestjs/swagger';

/**
 * 分页响应DTO
 * 
 * 用于返回分页查询的结果
 */
export class PaginationResponseDto<T> {
  /**
   * 数据列表
   */
  @ApiProperty({
    description: '数据列表',
    isArray: true,
  })
  list: T[];

  /**
   * 总记录数
   */
  @ApiProperty({
    description: '总记录数',
    example: 100,
  })
  total: number;

  /**
   * 当前页码
   */
  @ApiProperty({
    description: '当前页码',
    example: 1,
  })
  pageNo: number;

  /**
   * 每页数量
   */
  @ApiProperty({
    description: '每页数量',
    example: 10,
  })
  pageSize: number;

  /**
   * 总页数
   */
  @ApiProperty({
    description: '总页数',
    example: 10,
  })
  totalPages: number;

  constructor(list: T[], total: number, pageNo: number, pageSize: number) {
    this.list = list;
    this.total = total;
    this.pageNo = pageNo;
    this.pageSize = pageSize;
    this.totalPages = Math.ceil(total / pageSize);
  }

  /**
   * 创建分页响应
   */
  static create<T>(
    list: T[],
    total: number,
    pageNo: number,
    pageSize: number,
  ): PaginationResponseDto<T> {
    return new PaginationResponseDto(list, total, pageNo, pageSize);
  }
}

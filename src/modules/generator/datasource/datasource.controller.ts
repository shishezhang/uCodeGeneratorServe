import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CreateDataSourceDto } from '../dto/create-datasource.dto'
import { UpdateDataSourceDto } from '../dto/update-datasource.dto'
import { DataSourceService } from './datasource.service'

@ApiTags('代码生成-数据源管理')
@Controller('generator/datasource')
export class DataSourceController {
  constructor(private readonly dataSourceService: DataSourceService) {}

  @Post()
  @ApiOperation({ summary: '创建数据源' })
  @ApiResponse({ status: 201, description: '创建成功' })
  create(@Body() createDto: CreateDataSourceDto) {
    return this.dataSourceService.create(createDto)
  }

  @Get()
  @ApiOperation({ summary: '获取数据源列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  findAll() {
    return this.dataSourceService.findAll()
  }

  @Get(':id')
  @ApiOperation({ summary: '获取数据源详情' })
  @ApiResponse({ status: 200, description: '查询成功' })
  findOne(@Param('id') id: string) {
    return this.dataSourceService.findOne(+id)
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新数据源' })
  @ApiResponse({ status: 200, description: '更新成功' })
  update(@Param('id') id: string, @Body() updateDto: UpdateDataSourceDto) {
    return this.dataSourceService.update(+id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除数据源' })
  @ApiResponse({ status: 200, description: '删除成功' })
  remove(@Param('id') id: string) {
    return this.dataSourceService.remove(+id)
  }

  @Post(':id/test')
  @ApiOperation({ summary: '测试数据源连接' })
  @ApiResponse({ status: 200, description: '测试完成' })
  testConnection(@Param('id') id: string) {
    return this.dataSourceService.testConnection(+id)
  }
}

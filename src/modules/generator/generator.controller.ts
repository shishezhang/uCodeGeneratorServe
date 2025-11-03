import * as fs from 'node:fs'
import { Body, Controller, Get, Param, Post, Query, Res, StreamableFile } from '@nestjs/common'
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import { GenerateConfigDto } from './dto/generate-config.dto'
import { GeneratorService } from './generator.service'
import { TemplateService } from './template/template.service'

@ApiTags('代码生成器')
@Controller('generator')
export class GeneratorController {
  constructor(
    private readonly generatorService: GeneratorService,
    private readonly templateService: TemplateService,
  ) {}

  @Get('tables/:dataSourceId')
  @ApiOperation({ summary: '获取数据源的表列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getTables(@Param('dataSourceId') dataSourceId: string) {
    const tables = await this.generatorService.getTables(+dataSourceId)
    return {
      code: 200,
      data: tables,
      message: '查询成功',
    }
  }

  @Get('columns/:dataSourceId/:tableName')
  @ApiOperation({ summary: '获取表的字段信息' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getColumns(
    @Param('dataSourceId') dataSourceId: string,
    @Param('tableName') tableName: string,
  ) {
    const columns = await this.generatorService.getColumns(+dataSourceId, tableName)
    return {
      code: 200,
      data: columns,
      message: '查询成功',
    }
  }

  @Get('templates')
  @ApiOperation({ summary: '获取模板列表' })
  @ApiQuery({ name: 'type', required: false, description: '模板类型' })
  @ApiQuery({ name: 'category', required: false, description: '模板分类' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getTemplates(
    @Query('type') type?: string,
    @Query('category') category?: string,
  ) {
    const templates = await this.templateService.findAll(type, category)
    return {
      code: 200,
      data: templates,
      message: '查询成功',
    }
  }

  @Post('preview')
  @ApiOperation({ summary: '预览生成的代码' })
  @ApiResponse({ status: 200, description: '预览成功' })
  async preview(@Body() config: GenerateConfigDto) {
    const preview = await this.generatorService.preview(config)
    return {
      code: 200,
      data: preview,
      message: '预览成功',
    }
  }

  @Post('generate')
  @ApiOperation({ summary: '生成代码' })
  @ApiResponse({ status: 200, description: '生成成功' })
  async generate(@Body() config: GenerateConfigDto) {
    const result = await this.generatorService.generate(config)
    return {
      code: 200,
      data: {
        taskId: result.taskId,
        fileCount: result.files.length,
      },
      message: '生成成功',
    }
  }

  @Get('download/:taskId')
  @ApiOperation({ summary: '下载生成的代码' })
  @ApiResponse({ status: 200, description: '下载成功' })
  async download(
    @Param('taskId') taskId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const zipPath = this.generatorService.getZipPath(taskId)

    if (!fs.existsSync(zipPath)) {
      throw new Error('文件不存在或已过期')
    }

    const file = fs.createReadStream(zipPath)
    const fileName = `generated-code-${taskId}.zip`

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    })

    return new StreamableFile(file)
  }
}

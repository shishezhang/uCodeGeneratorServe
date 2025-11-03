import * as fs from 'node:fs'
import * as path from 'node:path'
import { BadRequestException, Injectable } from '@nestjs/common'
import archiver from 'archiver'
import { nanoid } from 'nanoid'
import { DataSourceService } from './datasource/datasource.service'
import { GenerateConfigDto } from './dto/generate-config.dto'
import { TemplateService } from './template/template.service'
import { ColumnInfo, DatabaseMetadataUtil, TableInfo } from './utils/database-metadata.util'
import { TemplateEngineUtil } from './utils/template-engine.util'
import { TypeMapperUtil } from './utils/type-mapper.util'

export interface GenerateFile {
  fileName: string
  filePath: string
  content: string
}

export interface GenerateResult {
  taskId: string
  files: GenerateFile[]
  zipPath: string
}

@Injectable()
export class GeneratorService {
  private readonly templateEngine: TemplateEngineUtil
  private readonly tempDir = path.join(process.cwd(), 'temp', 'generator')

  constructor(
    private readonly dataSourceService: DataSourceService,
    private readonly templateService: TemplateService,
  ) {
    this.templateEngine = new TemplateEngineUtil()
    this.ensureTempDir()
  }

  /**
   * 确保临时目录存在
   */
  private ensureTempDir() {
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true })
    }
  }

  /**
   * 获取表列表
   */
  async getTables(dataSourceId: number): Promise<TableInfo[]> {
    const dataSource = await this.dataSourceService.findOneWithPassword(dataSourceId)
    const connection = await this.dataSourceService.createConnection(dataSource)

    try {
      const tables = await DatabaseMetadataUtil.getTableInfo(connection)
      return tables
    }
    finally {
      await connection.destroy()
    }
  }

  /**
   * 获取表字段信息
   */
  async getColumns(dataSourceId: number, tableName: string): Promise<ColumnInfo[]> {
    const dataSource = await this.dataSourceService.findOneWithPassword(dataSourceId)
    const connection = await this.dataSourceService.createConnection(dataSource)

    try {
      const columns = await DatabaseMetadataUtil.getColumnInfo(connection, tableName)
      return columns
    }
    finally {
      await connection.destroy()
    }
  }

  /**
   * 预览生成的代码
   */
  async preview(config: GenerateConfigDto): Promise<Record<string, string>> {
    const files = await this.generateFiles(config)

    const preview: Record<string, string> = {}
    files.forEach((file) => {
      const fullPath = path.join(file.filePath, file.fileName)
      preview[fullPath] = file.content
    })

    return preview
  }

  /**
   * 生成代码并打包
   */
  async generate(config: GenerateConfigDto): Promise<GenerateResult> {
    const files = await this.generateFiles(config)
    const taskId = nanoid()
    const zipPath = await this.createZipFile(taskId, files)

    return {
      taskId,
      files,
      zipPath,
    }
  }

  /**
   * 生成文件列表
   */
  private async generateFiles(config: GenerateConfigDto): Promise<GenerateFile[]> {
    const files: GenerateFile[] = []

    // 获取模板
    const templates = await this.templateService.findByIds(config.templateIds)

    if (templates.length === 0) {
      throw new BadRequestException('未找到有效的模板')
    }

    // 获取数据库连接
    const dataSource = await this.dataSourceService.findOneWithPassword(config.dataSourceId)
    const connection = await this.dataSourceService.createConnection(dataSource)

    try {
      // 遍历每个表
      for (const tableName of config.tables) {
        // 获取表信息
        const tableInfos = await DatabaseMetadataUtil.getTableInfo(connection)
        const tableInfo = tableInfos.find(t => t.tableName === tableName)

        if (!tableInfo) {
          continue
        }

        // 获取字段信息
        const columns = await DatabaseMetadataUtil.getColumnInfo(connection, tableName)

        // 构建模板上下文
        const context = this.buildTemplateContext(tableInfo, columns, config)

        // 遍历每个模板
        for (const template of templates) {
          // 编译文件名和路径
          const fileName = this.templateEngine.compile(template.fileName, context)
          const filePath = this.templateEngine.compile(template.filePath, context)

          // 编译代码内容
          const content = this.templateEngine.compile(template.content, context)

          files.push({
            fileName,
            filePath,
            content,
          })
        }
      }
    }
    finally {
      await connection.destroy()
    }

    return files
  }

  /**
   * 构建模板上下文
   */
  private buildTemplateContext(tableInfo: TableInfo, columns: ColumnInfo[], config: GenerateConfigDto): any {
    const className = TypeMapperUtil.toPascalCase(tableInfo.tableName)

    // 分离出搜索字段和显示字段
    const searchColumns = columns.filter(col =>
      !col.isPrimary
      && ['varchar', 'char', 'text'].includes(col.dataType.toLowerCase()),
    ).slice(0, 3) // 最多3个搜索字段

    const displayColumns = columns.filter(col =>
      !col.isPrimary
      && !['text', 'longtext', 'mediumtext'].includes(col.dataType.toLowerCase()),
    ).slice(0, 6) // 最多6个显示字段

    return {
      tableName: tableInfo.tableName,
      tableComment: tableInfo.tableComment || tableInfo.tableName,
      className,
      moduleName: config.moduleName,
      packageName: config.packageName || '',
      author: config.author || 'Generator',
      date: new Date().toISOString().split('T')[0],
      columns: columns.map(col => ({
        ...col,
        propertyName: col.propertyName,
        tsType: col.tsType,
        javaType: TypeMapperUtil.toJava(col.dataType),
        component: TypeMapperUtil.toElementComponent(col.dataType),
        required: !col.nullable,
        width: this.getColumnWidth(col),
      })),
      searchColumns,
      displayColumns,
      primaryKey: columns.find(col => col.isPrimary),
      options: config.options,
    }
  }

  /**
   * 获取列宽度
   */
  private getColumnWidth(column: ColumnInfo): number {
    if (column.isPrimary)
      return 80
    if (column.dataType === 'datetime' || column.dataType === 'timestamp')
      return 160
    if (column.dataType === 'date')
      return 120
    if (column.maxLength && column.maxLength > 100)
      return 200
    return 150
  }

  /**
   * 创建ZIP文件
   */
  private async createZipFile(taskId: string, files: GenerateFile[]): Promise<string> {
    const zipFileName = `generated-code-${taskId}.zip`
    const zipPath = path.join(this.tempDir, zipFileName)
    const output = fs.createWriteStream(zipPath)
    const archive = archiver('zip', { zlib: { level: 9 } })

    return new Promise((resolve, reject) => {
      output.on('close', () => resolve(zipPath))
      archive.on('error', reject)

      archive.pipe(output)

      files.forEach((file) => {
        const fullPath = path.join(file.filePath, file.fileName)
        archive.append(file.content, { name: fullPath })
      })

      archive.finalize()
    })
  }

  /**
   * 获取ZIP文件路径
   */
  getZipPath(taskId: string): string {
    return path.join(this.tempDir, `generated-code-${taskId}.zip`)
  }

  /**
   * 清理临时文件
   */
  async cleanupTemp(taskId: string): Promise<void> {
    const zipPath = this.getZipPath(taskId)
    if (fs.existsSync(zipPath)) {
      fs.unlinkSync(zipPath)
    }
  }
}

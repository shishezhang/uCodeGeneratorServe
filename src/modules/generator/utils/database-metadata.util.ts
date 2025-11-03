import { DataSource as TypeORMDataSource } from 'typeorm'
import { TypeMapperUtil } from './type-mapper.util'

export interface TableInfo {
  tableName: string
  tableComment: string
  engine: string
  createTime: Date
  charset: string
}

export interface ColumnInfo {
  columnName: string
  dataType: string
  columnType: string
  columnComment: string
  nullable: boolean
  columnKey: string
  isPrimary: boolean
  isUnique: boolean
  extra: string
  defaultValue: any
  maxLength: number
  tsType: string
  propertyName: string
}

/**
 * 数据库元数据工具类
 */
export class DatabaseMetadataUtil {
  /**
   * 获取所有表信息
   */
  static async getTableInfo(connection: TypeORMDataSource): Promise<TableInfo[]> {
    const queryRunner = connection.createQueryRunner()

    try {
      const tables = await queryRunner.query(`
        SELECT 
          TABLE_NAME as tableName,
          TABLE_COMMENT as tableComment,
          ENGINE as engine,
          CREATE_TIME as createTime,
          TABLE_COLLATION as charset
        FROM 
          information_schema.TABLES
        WHERE 
          TABLE_SCHEMA = DATABASE()
        ORDER BY 
          TABLE_NAME
      `)

      return tables
    }
    finally {
      await queryRunner.release()
    }
  }

  /**
   * 获取表的字段信息
   */
  static async getColumnInfo(connection: TypeORMDataSource, tableName: string): Promise<ColumnInfo[]> {
    const queryRunner = connection.createQueryRunner()

    try {
      const columns = await queryRunner.query(`
        SELECT 
          COLUMN_NAME as columnName,
          DATA_TYPE as dataType,
          COLUMN_TYPE as columnType,
          COLUMN_COMMENT as columnComment,
          IS_NULLABLE as nullable,
          COLUMN_KEY as columnKey,
          EXTRA as extra,
          COLUMN_DEFAULT as defaultValue,
          CHARACTER_MAXIMUM_LENGTH as maxLength
        FROM 
          information_schema.COLUMNS
        WHERE 
          TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
        ORDER BY 
          ORDINAL_POSITION
      `, [tableName])

      return columns.map((col: any) => ({
        ...col,
        nullable: col.nullable === 'YES',
        isPrimary: col.columnKey === 'PRI',
        isUnique: col.columnKey === 'UNI',
        tsType: TypeMapperUtil.toTypeScript(col.dataType),
        propertyName: TypeMapperUtil.toCamelCase(col.columnName),
      }))
    }
    finally {
      await queryRunner.release()
    }
  }

  /**
   * 测试数据库连接
   */
  static async testConnection(connection: TypeORMDataSource): Promise<boolean> {
    try {
      await connection.query('SELECT 1')
      return true
    }
    catch (error) {
      throw new Error(`数据库连接失败: ${error.message}`)
    }
  }

  /**
   * 获取表的主键字段
   */
  static async getPrimaryKey(connection: TypeORMDataSource, tableName: string): Promise<string | null> {
    const columns = await this.getColumnInfo(connection, tableName)
    const primaryColumn = columns.find(col => col.isPrimary)
    return primaryColumn ? primaryColumn.columnName : null
  }

  /**
   * 判断表是否存在
   */
  static async tableExists(connection: TypeORMDataSource, tableName: string): Promise<boolean> {
    const queryRunner = connection.createQueryRunner()

    try {
      const result = await queryRunner.query(`
        SELECT COUNT(*) as count
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
      `, [tableName])

      return result[0].count > 0
    }
    finally {
      await queryRunner.release()
    }
  }
}

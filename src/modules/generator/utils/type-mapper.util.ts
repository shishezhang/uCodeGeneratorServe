/**
 * 数据库类型映射工具类
 */
export class TypeMapperUtil {
  /**
   * MySQL类型映射到TypeScript类型
   */
  static toTypeScript(mysqlType: string): string {
    const type = mysqlType.toLowerCase()

    const typeMap: Record<string, string> = {
      varchar: 'string',
      char: 'string',
      text: 'string',
      tinytext: 'string',
      mediumtext: 'string',
      longtext: 'string',
      int: 'number',
      tinyint: 'number',
      smallint: 'number',
      mediumint: 'number',
      bigint: 'number',
      float: 'number',
      double: 'number',
      decimal: 'number',
      date: 'Date',
      datetime: 'Date',
      timestamp: 'Date',
      time: 'string',
      year: 'number',
      json: 'any',
      boolean: 'boolean',
    }

    // 特殊处理 tinyint(1) 作为 boolean
    if (type.includes('tinyint(1)')) {
      return 'boolean'
    }

    return typeMap[type] || 'any'
  }

  /**
   * MySQL类型映射到Java类型
   */
  static toJava(mysqlType: string): string {
    const type = mysqlType.toLowerCase()

    const typeMap: Record<string, string> = {
      varchar: 'String',
      char: 'String',
      text: 'String',
      tinytext: 'String',
      mediumtext: 'String',
      longtext: 'String',
      int: 'Integer',
      tinyint: 'Integer',
      smallint: 'Integer',
      mediumint: 'Integer',
      bigint: 'Long',
      float: 'Float',
      double: 'Double',
      decimal: 'BigDecimal',
      date: 'LocalDate',
      datetime: 'LocalDateTime',
      timestamp: 'LocalDateTime',
      time: 'LocalTime',
      year: 'Integer',
      json: 'String',
      boolean: 'Boolean',
    }

    if (type.includes('tinyint(1)')) {
      return 'Boolean'
    }

    return typeMap[type] || 'Object'
  }

  /**
   * 映射到Element Plus组件类型
   */
  static toElementComponent(mysqlType: string): string {
    const type = mysqlType.toLowerCase()

    const componentMap: Record<string, string> = {
      varchar: 'el-input',
      char: 'el-input',
      text: 'el-input',
      tinytext: 'el-input',
      mediumtext: 'el-input',
      longtext: 'el-input',
      int: 'el-input-number',
      tinyint: 'el-input-number',
      smallint: 'el-input-number',
      mediumint: 'el-input-number',
      bigint: 'el-input-number',
      float: 'el-input-number',
      double: 'el-input-number',
      decimal: 'el-input-number',
      date: 'el-date-picker',
      datetime: 'el-date-picker',
      timestamp: 'el-date-picker',
      boolean: 'el-switch',
    }

    if (type.includes('tinyint(1)')) {
      return 'el-switch'
    }

    return componentMap[type] || 'el-input'
  }

  /**
   * 下划线转驼峰
   */
  static toCamelCase(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
  }

  /**
   * 下划线转帕斯卡
   */
  static toPascalCase(str: string): string {
    const camelCase = this.toCamelCase(str)
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1)
  }

  /**
   * 驼峰转短横线
   */
  static toKebabCase(str: string): string {
    return str.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '')
  }

  /**
   * 帕斯卡转下划线
   */
  static toSnakeCase(str: string): string {
    return str.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '')
  }
}

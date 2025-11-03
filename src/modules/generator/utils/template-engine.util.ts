import * as Handlebars from 'handlebars'
import { TypeMapperUtil } from './type-mapper.util'

/**
 * 模板引擎工具类
 */
export class TemplateEngineUtil {
  private handlebars: typeof Handlebars

  constructor() {
    this.handlebars = Handlebars.create()
    this.registerHelpers()
  }

  /**
   * 注册自定义Helper函数
   */
  private registerHelpers() {
    // 驼峰命名
    this.handlebars.registerHelper('camelCase', (str: string) => {
      return TypeMapperUtil.toCamelCase(str)
    })

    // Pascal命名
    this.handlebars.registerHelper('pascalCase', (str: string) => {
      return TypeMapperUtil.toPascalCase(str)
    })

    // kebab命名
    this.handlebars.registerHelper('kebabCase', (str: string) => {
      return TypeMapperUtil.toKebabCase(str)
    })

    // snake命名
    this.handlebars.registerHelper('snakeCase', (str: string) => {
      return TypeMapperUtil.toSnakeCase(str)
    })

    // 大写首字母
    this.handlebars.registerHelper('upperFirst', (str: string) => {
      return str.charAt(0).toUpperCase() + str.slice(1)
    })

    // 小写首字母
    this.handlebars.registerHelper('lowerFirst', (str: string) => {
      return str.charAt(0).toLowerCase() + str.slice(1)
    })

    // 判断是否相等
    this.handlebars.registerHelper('eq', (a: any, b: any) => {
      return a === b
    })

    // 判断是否不相等
    this.handlebars.registerHelper('ne', (a: any, b: any) => {
      return a !== b
    })

    // 判断是否大于
    this.handlebars.registerHelper('gt', (a: any, b: any) => {
      return a > b
    })

    // 判断是否小于
    this.handlebars.registerHelper('lt', (a: any, b: any) => {
      return a < b
    })

    // 逻辑与
    this.handlebars.registerHelper('and', (...args: any[]) => {
      // 最后一个参数是 Handlebars options
      const options = args[args.length - 1]
      args = args.slice(0, -1)
      return args.every(Boolean)
    })

    // 逻辑或
    this.handlebars.registerHelper('or', (...args: any[]) => {
      const options = args[args.length - 1]
      args = args.slice(0, -1)
      return args.some(Boolean)
    })

    // 数组包含
    this.handlebars.registerHelper('includes', (array: any[], value: any) => {
      return array && array.includes(value)
    })

    // 数组长度
    this.handlebars.registerHelper('length', (array: any[]) => {
      return array ? array.length : 0
    })

    // 日期格式化
    this.handlebars.registerHelper('dateFormat', (date: Date, format: string) => {
      if (!date)
        return ''
      const d = new Date(date)
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    })

    // JSON字符串化
    this.handlebars.registerHelper('json', (obj: any) => {
      return JSON.stringify(obj, null, 2)
    })
  }

  /**
   * 编译模板
   */
  compile(templateContent: string, context: any): string {
    try {
      const template = this.handlebars.compile(templateContent)
      return template(context)
    }
    catch (error) {
      throw new Error(`模板编译失败: ${error.message}`)
    }
  }

  /**
   * 批量编译
   */
  compileMultiple(templates: Array<{ content: string, context: any }>): string[] {
    return templates.map(({ content, context }) => this.compile(content, context))
  }

  /**
   * 验证模板语法
   */
  validate(templateContent: string): { valid: boolean, error?: string } {
    try {
      this.handlebars.compile(templateContent)
      return { valid: true }
    }
    catch (error) {
      return { valid: false, error: error.message }
    }
  }
}

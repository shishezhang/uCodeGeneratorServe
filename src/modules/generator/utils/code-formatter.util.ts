import prettier from 'prettier'

/**
 * 代码格式化工具类
 */
export class CodeFormatterUtil {
  /**
   * 格式化代码
   */
  static async format(code: string, fileType: string): Promise<string> {
    try {
      const parser = this.getParser(fileType)

      if (!parser) {
        return code
      }

      return await prettier.format(code, {
        parser,
        semi: false,
        singleQuote: true,
        trailingComma: 'none',
        printWidth: 100,
        tabWidth: 2,
        useTabs: false,
        arrowParens: 'avoid',
        endOfLine: 'lf',
      })
    }
    catch (error) {
      console.error('代码格式化失败:', error.message)
      return code
    }
  }

  /**
   * 根据文件类型获取Parser
   */
  private static getParser(fileType: string): string | null {
    const parserMap: Record<string, string> = {
      ts: 'typescript',
      typescript: 'typescript',
      js: 'babel',
      javascript: 'babel',
      vue: 'vue',
      json: 'json',
      html: 'html',
      css: 'css',
      scss: 'scss',
      less: 'less',
      md: 'markdown',
      markdown: 'markdown',
    }

    return parserMap[fileType.toLowerCase()] || null
  }

  /**
   * 从文件名推断文件类型
   */
  static getFileTypeFromFileName(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase()
    return ext || ''
  }

  /**
   * 批量格式化
   */
  static async formatMultiple(files: Array<{ fileName: string, content: string }>): Promise<Array<{ fileName: string, content: string }>> {
    const formatted = []

    for (const file of files) {
      const fileType = this.getFileTypeFromFileName(file.fileName)
      const content = await this.format(file.content, fileType)
      formatted.push({
        fileName: file.fileName,
        content,
      })
    }

    return formatted
  }

  /**
   * 检查代码是否符合格式规范
   */
  static async check(code: string, fileType: string): Promise<boolean> {
    try {
      const formatted = await this.format(code, fileType)
      return code === formatted
    }
    catch (error) {
      return false
    }
  }
}

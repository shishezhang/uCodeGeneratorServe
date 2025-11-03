import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'
import { Template } from '../entities/template.entity'

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(Template)
    private readonly templateRepository: Repository<Template>,
  ) {}

  /**
   * 查询所有模板
   */
  async findAll(type?: string, category?: string): Promise<Template[]> {
    const where: any = { status: 1 }

    if (type) {
      where.type = type
    }

    if (category) {
      where.category = category
    }

    return await this.templateRepository.find({ where })
  }

  /**
   * 根据ID查询模板
   */
  async findOne(id: number): Promise<Template> {
    const template = await this.templateRepository.findOne({ where: { id } })

    if (!template) {
      throw new NotFoundException('模板不存在')
    }

    return template
  }

  /**
   * 根据ID数组批量查询模板
   */
  async findByIds(ids: number[]): Promise<Template[]> {
    if (!ids || ids.length === 0) {
      return []
    }

    return await this.templateRepository.find({
      where: { id: In(ids), status: 1 },
    })
  }

  /**
   * 根据类型查询模板
   */
  async findByType(type: string): Promise<Template[]> {
    return await this.templateRepository.find({
      where: { type, status: 1 },
    })
  }

  /**
   * 根据分类查询模板
   */
  async findByCategory(category: string): Promise<Template[]> {
    return await this.templateRepository.find({
      where: { category, status: 1 },
    })
  }
}

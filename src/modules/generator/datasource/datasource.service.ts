import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import * as CryptoJS from 'crypto-js'
import { Repository, DataSource as TypeORMDataSource } from 'typeorm'
import { CreateDataSourceDto } from '../dto/create-datasource.dto'
import { UpdateDataSourceDto } from '../dto/update-datasource.dto'
import { DataSource } from '../entities/datasource.entity'
import { DatabaseMetadataUtil } from '../utils/database-metadata.util'

@Injectable()
export class DataSourceService {
  private readonly encryptKey = process.env.DATASOURCE_SECRET_KEY || 'default-secret-key-32-characters'
  private readonly encryptIV = process.env.DATASOURCE_SECRET_IV || 'default-iv-16chr'

  constructor(
    @InjectRepository(DataSource)
    private readonly dataSourceRepository: Repository<DataSource>,
  ) {}

  /**
   * 创建数据源
   */
  async create(createDto: CreateDataSourceDto): Promise<DataSource> {
    // 检查名称是否已存在
    const existing = await this.dataSourceRepository.findOne({
      where: { name: createDto.name },
    })

    if (existing) {
      throw new BadRequestException('数据源名称已存在')
    }

    // 加密密码
    const encryptedPassword = this.encryptPassword(createDto.password)

    const dataSource = this.dataSourceRepository.create({
      ...createDto,
      password: encryptedPassword,
    })

    return await this.dataSourceRepository.save(dataSource)
  }

  /**
   * 查询所有数据源
   */
  async findAll(): Promise<DataSource[]> {
    return await this.dataSourceRepository.find({
      select: ['id', 'name', 'type', 'host', 'port', 'database', 'username', 'status', 'createTime', 'updateTime'],
    })
  }

  /**
   * 根据ID查询数据源
   */
  async findOne(id: number): Promise<DataSource> {
    const dataSource = await this.dataSourceRepository.findOne({
      where: { id },
      select: ['id', 'name', 'type', 'host', 'port', 'database', 'username', 'status', 'createTime', 'updateTime'],
    })

    if (!dataSource) {
      throw new NotFoundException('数据源不存在')
    }

    return dataSource
  }

  /**
   * 根据ID查询数据源(包含密码)
   */
  async findOneWithPassword(id: number): Promise<DataSource> {
    const dataSource = await this.dataSourceRepository
      .createQueryBuilder('ds')
      .addSelect('ds.password')
      .where('ds.id = :id', { id })
      .getOne()

    if (!dataSource) {
      throw new NotFoundException('数据源不存在')
    }

    return dataSource
  }

  /**
   * 更新数据源
   */
  async update(id: number, updateDto: UpdateDataSourceDto): Promise<DataSource> {
    const dataSource = await this.findOne(id)

    // 如果更新了密码，需要重新加密
    if (updateDto.password) {
      updateDto.password = this.encryptPassword(updateDto.password)
    }

    Object.assign(dataSource, updateDto)
    await this.dataSourceRepository.save(dataSource)

    return this.findOne(id)
  }

  /**
   * 删除数据源
   */
  async remove(id: number): Promise<void> {
    const dataSource = await this.findOne(id)
    await this.dataSourceRepository.remove(dataSource)
  }

  /**
   * 测试数据库连接
   */
  async testConnection(id: number): Promise<{ success: boolean, message: string }> {
    try {
      const dataSource = await this.findOneWithPassword(id)
      const connection = await this.createConnection(dataSource)

      await DatabaseMetadataUtil.testConnection(connection)
      await connection.destroy()

      return {
        success: true,
        message: '连接成功',
      }
    }
    catch (error) {
      return {
        success: false,
        message: error.message || '连接失败',
      }
    }
  }

  /**
   * 创建数据库连接
   */
  async createConnection(dataSource: DataSource): Promise<TypeORMDataSource> {
    const password = this.decryptPassword(dataSource.password)

    const connection = new TypeORMDataSource({
      type: dataSource.type as any,
      host: dataSource.host,
      port: dataSource.port,
      username: dataSource.username,
      password,
      database: dataSource.database,
      synchronize: false,
      logging: false,
    })

    await connection.initialize()
    return connection
  }

  /**
   * 加密密码
   */
  private encryptPassword(password: string): string {
    try {
      const encrypted = CryptoJS.AES.encrypt(password, this.encryptKey).toString()
      return encrypted
    }
    catch (error) {
      throw new Error('密码加密失败')
    }
  }

  /**
   * 解密密码
   */
  private decryptPassword(encryptedPassword: string): string {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedPassword, this.encryptKey)
      return decrypted.toString(CryptoJS.enc.Utf8)
    }
    catch (error) {
      throw new Error('密码解密失败')
    }
  }
}

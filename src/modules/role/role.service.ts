import { Injectable, NotFoundException, Logger, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

/**
 * 角色服务类
 * 负责处理角色相关的业务逻辑
 * 包括角色的增删改查操作
 */
@Injectable()
export class RoleService {
  // 日志记录器
  private readonly logger = new Logger(RoleService.name);

  /**
   * 构造函数
   * 注入 Role 实体的 Repository，用于数据库操作
   */
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    try {
      this.logger.log(`Creating role: ${createRoleDto.name}`);
      
      // Check if role name already exists
      const existingRole = await this.roleRepository.findOne({
        where: { name: createRoleDto.name },
      });

      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }

      const role = this.roleRepository.create(createRoleDto);
      await this.roleRepository.save(role);

      this.logger.log(`Role created successfully: ${role.id}`);
      return role;
    } catch (error) {
      this.logger.error(`Failed to create role: ${error.message}`);
      throw error;
    }
  }

  async findAll(): Promise<Role[]> {
    this.logger.log('Fetching all roles');
    return this.roleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Role> {
    this.logger.log(`Fetching role with id: ${id}`);
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    try {
      this.logger.log(`Updating role with id: ${id}`);
      
      // Check if role exists
      const role = await this.findOne(id);

      // If name is being updated, check if it's already taken
      if (updateRoleDto.name) {
        const existingRole = await this.roleRepository.findOne({
          where: { name: updateRoleDto.name },
        });

        if (existingRole && existingRole.id !== id) {
          throw new ConflictException('Role name already exists');
        }
      }

      Object.assign(role, updateRoleDto);
      await this.roleRepository.save(role);

      this.logger.log(`Role updated successfully: ${id}`);
      return role;
    } catch (error) {
      this.logger.error(`Failed to update role: ${error.message}`);
      throw error;
    }
  }

  async remove(id: number): Promise<Role> {
    try {
      this.logger.log(`Deleting role with id: ${id}`);
      
      // Check if role exists
      const role = await this.findOne(id);

      await this.roleRepository.remove(role);

      this.logger.log(`Role deleted successfully: ${id}`);
      return role;
    } catch (error) {
      this.logger.error(`Failed to delete role: ${error.message}`);
      throw error;
    }
  }
}

import { Injectable, NotFoundException, Logger, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

/**
 * 用户服务类
 * 负责处理用户相关的业务逻辑
 * 包括用户的增删改查操作
 */
@Injectable()
export class UserService {
  // 日志记录器
  private readonly logger = new Logger(UserService.name);

  /**
   * 构造函数
   * 注入 User 实体的 Repository，用于数据库操作
   */
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 创建新用户
   * @param createUserDto - 创建用户的数据
   * @returns 创建成功的用户实体
   * @throws ConflictException - 当用户名已存在时
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      this.logger.log(`Creating user: ${createUserDto.username}`);
      
      // 检查用户名是否已存在
      const existingUser = await this.userRepository.findOne({
        where: { username: createUserDto.username },
      });

      if (existingUser) {
        throw new ConflictException('Username already exists');
      }

      // 创建用户实体并保存到数据库
      const user = this.userRepository.create(createUserDto);
      await this.userRepository.save(user);

      this.logger.log(`User created successfully: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`Failed to create user: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取所有用户列表
   * @returns 用户数组，按创建时间降序排列
   */
  async findAll(): Promise<User[]> {
    this.logger.log('Fetching all users');
    return this.userRepository.find({
      order: { createdAt: 'DESC' },  // 按创建时间降序
    });
  }

  /**
   * 根据ID获取单个用户
   * @param id - 用户ID
   * @returns 用户实体
   * @throws NotFoundException - 当用户不存在时
   */
  async findOne(id: number): Promise<User> {
    this.logger.log(`Fetching user with id: ${id}`);
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  /**
   * 更新用户信息
   * @param id - 用户ID
   * @param updateUserDto - 要更新的用户数据
   * @returns 更新后的用户实体
   * @throws NotFoundException - 当用户不存在时
   * @throws ConflictException - 当新用户名已被其他用户使用时
   */
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      this.logger.log(`Updating user with id: ${id}`);
      
      // 检查用户是否存在
      const user = await this.findOne(id);

      // 如果要更新用户名，检查新用户名是否已被占用
      if (updateUserDto.username) {
        const existingUser = await this.userRepository.findOne({
          where: { username: updateUserDto.username },
        });

        if (existingUser && existingUser.id !== id) {
          throw new ConflictException('Username already exists');
        }
      }

      // 合并更新数据并保存
      Object.assign(user, updateUserDto);
      await this.userRepository.save(user);

      this.logger.log(`User updated successfully: ${id}`);
      return user;
    } catch (error) {
      this.logger.error(`Failed to update user: ${error.message}`);
      throw error;
    }
  }

  /**
   * 删除用户
   * @param id - 用户ID
   * @returns 被删除的用户实体
   * @throws NotFoundException - 当用户不存在时
   */
  async remove(id: number): Promise<User> {
    try {
      this.logger.log(`Deleting user with id: ${id}`);
      
      // 检查用户是否存在
      const user = await this.findOne(id);

      // 从数据库中删除用户
      await this.userRepository.remove(user);

      this.logger.log(`User deleted successfully: ${id}`);
      return user;
    } catch (error) {
      this.logger.error(`Failed to delete user: ${error.message}`);
      throw error;
    }
  }

  /**
   * 根据用户名查找用户
   * 用于登录时验证用户
   * 
   * @param username - 用户名
   * @returns 用户实体(包含密码) 或 null
   */
  async findByUsername(username: string): Promise<User | null> {
    this.logger.log(`查询用户: ${username}`);
    
    return this.userRepository.findOne({
      where: { username },
    });
  }
}

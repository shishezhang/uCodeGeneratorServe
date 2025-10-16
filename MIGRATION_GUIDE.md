# Prisma 到 TypeORM 迁移指南

## 迁移完成 ✅

项目已成功从 Prisma 迁移到 TypeORM。

## 主要变化

### 1. 依赖变化

**移除:**
- `@prisma/client`
- `prisma`

**新增:**
- `@nestjs/typeorm`
- `typeorm`
- `mysql2`

### 2. 实体定义

**之前 (Prisma schema.prisma):**
```prisma
model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique @db.VarChar(50)
  password  String   @db.VarChar(255)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  @@map("users")
}
```

**现在 (TypeORM User Entity):**
```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### 3. 数据库操作对比

| 操作 | Prisma | TypeORM |
|------|--------|---------|
| 查询所有 | `prisma.user.findMany()` | `userRepository.find()` |
| 按ID查询 | `prisma.user.findUnique({ where: { id } })` | `userRepository.findOne({ where: { id } })` |
| 创建 | `prisma.user.create({ data })` | `userRepository.create(data)` + `save()` |
| 更新 | `prisma.user.update({ where, data })` | `Object.assign(entity, data)` + `save()` |
| 删除 | `prisma.user.delete({ where })` | `userRepository.remove(entity)` |
| 排序 | `orderBy: { createdAt: 'desc' }` | `order: { createdAt: 'DESC' }` |

### 4. 配置变化

**之前 (.env):**
```env
DATABASE_URL="mysql://username:password@localhost:3306/database"
```

**现在 (.env):**
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=ucode_generator
```

### 5. 模块配置

**之前 (AppModule):**
```typescript
imports: [PrismaModule, UserModule]
```

**现在 (AppModule):**
```typescript
imports: [
  TypeOrmModule.forRoot({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    entities: [User],
    synchronize: process.env.NODE_ENV === 'development',
  }),
  UserModule,
]
```

## TypeORM 的优势

### ✅ 开箱即用
- 不需要 `generate` 步骤
- 修改实体后直接使用
- 开发模式自动同步表结构

### ✅ 灵活的查询方式
```typescript
// 1. Repository API
await userRepository.find({ where: { username: 'test' } });

// 2. Query Builder
await userRepository
  .createQueryBuilder('user')
  .where('user.username = :username', { username: 'test' })
  .getMany();

// 3. 原生 SQL
await userRepository.query('SELECT * FROM users WHERE username = ?', ['test']);
```

### ✅ 装饰器语法
```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @OneToMany(() => Post, post => post.user)
  posts: Post[];
}
```

## 快速开始

### 1. 更新环境变量

编辑 `.env` 文件:
```env
NODE_ENV=development
PORT=3000
DB_HOST=47.107.80.151
DB_PORT=3306
DB_USERNAME=uCodeGener
DB_PASSWORD=your_password
DB_DATABASE=ucodegener
```

### 2. 启动应用

```bash
# 开发模式(自动同步表结构)
pnpm run start:dev
```

**注意**: 
- 开发模式下 `synchronize: true` 会自动创建/更新表结构
- 生产环境请设置 `synchronize: false` 并使用迁移

### 3. 验证

访问:
- API: http://localhost:3000/api
- Swagger文档: http://localhost:3000/api-docs

## 常见问题

### Q: 需要手动创建数据库表吗?
**A**: 不需要。开发模式下 TypeORM 会自动同步表结构。

### Q: 如何查看生成的 SQL?
**A**: 在 `app.module.ts` 中设置 `logging: true`。

### Q: 生产环境如何管理数据库变更?
**A**: 使用 TypeORM 迁移系统:
```bash
pnpm run typeorm:migration:generate -n CreateUserTable
pnpm run typeorm:migration:run
```

### Q: 可以连接已存在的数据库吗?
**A**: 可以。只需配置正确的数据库连接信息,TypeORM 会自动识别表结构。

## 总结

迁移完成后,你将获得:
- ✅ 更简单的开发流程(无需 generate)
- ✅ 更灵活的查询方式
- ✅ 更好的 TypeScript 支持
- ✅ 类似 JPA/MyBatis-Plus 的使用体验

享受 TypeORM 带来的便利! 🎉

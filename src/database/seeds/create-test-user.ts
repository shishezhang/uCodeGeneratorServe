import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 加载环境变量
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

/**
 * 创建测试用户脚本
 * 
 * 用于初始化系统管理员账号
 * 
 * 使用方式:
 * npx ts-node -r tsconfig-paths/register src/database/seeds/create-test-user.ts
 */
async function createTestUser() {
  console.log('========================================');
  console.log('🚀 开始创建测试用户');
  console.log('========================================\n');

  // 数据库配置
  const dbConfig = {
    type: 'mysql' as const,
    host: process.env.DB_HOST || '47.107.80.151',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'uCodeGener',
    password: process.env.DB_PASSWORD || 'SpPW5CtkdXGHkPH7',
    database: process.env.DB_DATABASE || 'ucodegener',
    synchronize: false,
  };

  console.log('📊 数据库配置:');
  console.log(`  Host: ${dbConfig.host}:${dbConfig.port}`);
  console.log(`  Database: ${dbConfig.database}`);
  console.log(`  Username: ${dbConfig.username}`);
  console.log(`  Password: ${'*'.repeat(dbConfig.password.length)}\n`);

  // 创建数据库连接
  const dataSource = new DataSource(dbConfig);

  try {
    // 连接数据库
    console.log('🔌 正在连接数据库...');
    await dataSource.initialize();
    console.log('✅ 数据库连接成功\n');

    // 检查users表是否存在
    console.log('🔍 检查users表是否存在...');
    const tables = await dataSource.query(
      "SHOW TABLES LIKE 'users'"
    );

    if (tables.length === 0) {
      console.log('❌ users表不存在，请先运行应用以创建表');
      console.log('   提示: pnpm run start:dev\n');
      await dataSource.destroy();
      process.exit(1);
    }
    console.log('✅ users表存在\n');

    // 检查用户是否已存在
    console.log('🔍 检查用户是否已存在...');
    const existingUser = await dataSource.query(
      'SELECT id, username, created_at FROM users WHERE username = ?',
      ['koi'],
    );

    if (existingUser.length > 0) {
      console.log('⚠️  测试用户已存在:');
      console.log(`  ID: ${existingUser[0].id}`);
      console.log(`  用户名: ${existingUser[0].username}`);
      console.log(`  创建时间: ${existingUser[0].created_at}\n`);
      console.log('💡 如需重新创建，请先删除该用户:');
      console.log(`   DELETE FROM users WHERE username = 'koi';\n`);
      await dataSource.destroy();
      return;
    }
    console.log('✅ 用户不存在，可以创建\n');

    // 加密密码
    console.log('🔐 正在加密密码...');
    const plainPassword = '123456';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    console.log(`✅ 密码加密成功`);
    console.log(`  原始密码: ${plainPassword}`);
    console.log(`  哈希密码: ${hashedPassword}\n`);

    // 插入测试用户
    console.log('💾 正在插入测试用户...');
    const result = await dataSource.query(
      `INSERT INTO users (username, password, created_at, updated_at) 
       VALUES (?, ?, NOW(), NOW())`,
      ['koi', hashedPassword],
    );
    console.log(`✅ 测试用户创建成功！插入ID: ${result.insertId}\n`);

    // 验证用户创建
    console.log('🔍 验证用户创建...');
    const createdUser = await dataSource.query(
      'SELECT id, username, created_at, updated_at FROM users WHERE username = ?',
      ['koi'],
    );
    
    if (createdUser.length > 0) {
      console.log('✅ 用户验证成功:');
      console.log(`  ID: ${createdUser[0].id}`);
      console.log(`  用户名: ${createdUser[0].username}`);
      console.log(`  创建时间: ${createdUser[0].created_at}`);
      console.log(`  更新时间: ${createdUser[0].updated_at}\n`);
    }

    console.log('========================================');
    console.log('🎉 测试用户创建完成！');
    console.log('========================================');
    console.log('\n📝 登录信息:');
    console.log('  用户名: koi');
    console.log('  密码: 123456');
    console.log('\n🔗 测试登录接口:');
    console.log('  POST http://localhost:3000/api/auth/login');
    console.log('  Body: {"loginName":"koi","password":"123456"}\n');

    await dataSource.destroy();
  } catch (error: any) {
    console.log('\n========================================');
    console.error('❌ 创建测试用户失败');
    console.log('========================================');
    console.error(`错误信息: ${error.message}`);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 可能的原因:');
      console.error('  - 数据库密码错误');
      console.error('  - 数据库用户名错误');
      console.error('  - 数据库访问权限不足\n');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 可能的原因:');
      console.error('  - 数据库服务未启动');
      console.error('  - 数据库主机地址或端口错误\n');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 可能的原因:');
      console.error('  - 数据库不存在');
      console.error('  - 请先创建数据库: CREATE DATABASE ucodegener;\n');
    }
    
    process.exit(1);
  }
}

createTestUser();

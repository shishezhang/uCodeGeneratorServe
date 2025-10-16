-- 创建测试用户脚本
-- 请在MySQL数据库中执行此脚本

-- 使用数据库
USE ucodegener;

-- 创建测试用户
-- 用户名: koi
-- 密码: 123456 (bcrypt加密后)
INSERT INTO `user` (`username`, `password`, `createdAt`, `updatedAt`) 
VALUES (
  'koi', 
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
  NOW(), 
  NOW()
);

-- 验证用户创建成功
SELECT id, username, createdAt FROM `user` WHERE username = 'koi';

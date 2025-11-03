-- ============================================
-- 代码生成器相关表结构
-- ============================================

-- 数据源表
DROP TABLE IF EXISTS `gen_datasource`;
CREATE TABLE `gen_datasource` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(100) NOT NULL COMMENT '数据源名称',
  `type` varchar(20) NOT NULL DEFAULT 'mysql' COMMENT '数据库类型: mysql, postgresql',
  `host` varchar(200) NOT NULL COMMENT '主机地址',
  `port` int NOT NULL DEFAULT 3306 COMMENT '端口号',
  `database` varchar(100) NOT NULL COMMENT '数据库名',
  `username` varchar(100) NOT NULL COMMENT '用户名',
  `password` varchar(500) NOT NULL COMMENT '密码(加密存储)',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代码生成-数据源配置表';

-- 模板表
DROP TABLE IF EXISTS `gen_template`;
CREATE TABLE `gen_template` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(100) NOT NULL COMMENT '模板名称',
  `type` varchar(50) NOT NULL COMMENT '模板类型: entity, service, controller, vue, api',
  `category` varchar(50) NOT NULL COMMENT '分类: backend, frontend',
  `content` text NOT NULL COMMENT '模板内容',
  `file_name` varchar(200) NOT NULL COMMENT '文件名规则',
  `file_path` varchar(500) NOT NULL COMMENT '文件路径规则',
  `description` varchar(500) DEFAULT NULL COMMENT '模板描述',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代码生成-模板管理表';

-- 生成配置表
DROP TABLE IF EXISTS `gen_config`;
CREATE TABLE `gen_config` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `datasource_id` int NOT NULL COMMENT '数据源ID',
  `table_name` varchar(100) NOT NULL COMMENT '表名',
  `class_name` varchar(100) DEFAULT NULL COMMENT '类名',
  `module_name` varchar(100) DEFAULT NULL COMMENT '模块名',
  `package_name` varchar(200) DEFAULT NULL COMMENT '包名',
  `author` varchar(50) DEFAULT NULL COMMENT '作者',
  `options` json DEFAULT NULL COMMENT '生成选项配置',
  `custom_fields` json DEFAULT NULL COMMENT '自定义字段配置',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_datasource_table` (`datasource_id`, `table_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代码生成-配置表';

-- 生成历史表
DROP TABLE IF EXISTS `gen_history`;
CREATE TABLE `gen_history` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `task_id` varchar(50) NOT NULL COMMENT '任务ID',
  `datasource_id` int NOT NULL COMMENT '数据源ID',
  `tables` json NOT NULL COMMENT '生成的表列表',
  `templates` json NOT NULL COMMENT '使用的模板列表',
  `config` json DEFAULT NULL COMMENT '生成配置',
  `file_count` int NOT NULL DEFAULT 0 COMMENT '生成文件数量',
  `file_path` varchar(500) DEFAULT NULL COMMENT '文件存储路径',
  `status` tinyint NOT NULL DEFAULT 0 COMMENT '状态: 0-生成中 1-成功 2-失败',
  `error_message` text COMMENT '错误信息',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_id` (`task_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代码生成-历史记录表';

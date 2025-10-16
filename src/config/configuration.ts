/**
 * 应用配置工厂函数
 * 从环境变量中读取配置并返回配置对象
 * 这些配置可以通过 ConfigService 在整个应用中访问
 */
export default () => ({
  // 应用运行端口，默认 3000
  port: parseInt(process.env.PORT || '3000', 10),
  
  // 运行环境：development(开发) / production(生产)
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // 数据库配置
  database: {
    url: process.env.DATABASE_URL,  // 数据库连接字符串(可选)
  },
});

/**
 * JWT认证功能测试脚本
 * 
 * 使用Node.js原生http模块测试登录和获取用户信息接口
 */

const http = require('http');

// 测试配置
const baseURL = 'localhost';
const port = 3000;

// 工具函数：发送HTTP请求
function request(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: baseURL,
      port: port,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: JSON.parse(body),
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body,
          });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// 测试函数
async function runTests() {
  console.log('========================================');
  console.log('🧪 JWT认证功能测试');
  console.log('========================================\n');

  let token = null;

  // 测试1: 用户登录
  try {
    console.log('测试1: 用户登录');
    console.log('----------------------------------------');
    const loginData = {
      loginName: 'koi',
      password: '123456',
      securityCode: '1234',
    };
    
    console.log('请求: POST /api/auth/login');
    console.log('数据:', JSON.stringify(loginData, null, 2));
    
    const loginRes = await request('POST', '/api/auth/login', loginData);
    
    console.log(`响应状态: ${loginRes.statusCode}`);
    console.log('响应数据:', JSON.stringify(loginRes.body, null, 2));
    
    if (loginRes.statusCode === 200 && loginRes.body.data && loginRes.body.data.tokenValue) {
      token = loginRes.body.data.tokenValue;
      console.log('✅ 登录成功！');
      console.log(`Token: ${token.substring(0, 50)}...\n`);
    } else {
      console.log('❌ 登录失败！\n');
      return;
    }
  } catch (error) {
    console.error('❌ 测试1失败:', error.message, '\n');
    return;
  }

  // 测试2: 获取用户信息（携带token）
  try {
    console.log('测试2: 获取登录用户信息（携带token）');
    console.log('----------------------------------------');
    
    console.log('请求: GET /api/koi/sysLoginUser/getLoginUserInfo');
    console.log(`Authorization: Bearer ${token.substring(0, 30)}...`);
    
    const userInfoRes = await request(
      'GET',
      '/api/koi/sysLoginUser/getLoginUserInfo',
      null,
      { Authorization: `Bearer ${token}` }
    );
    
    console.log(`响应状态: ${userInfoRes.statusCode}`);
    console.log('响应数据:', JSON.stringify(userInfoRes.body, null, 2));
    
    if (userInfoRes.statusCode === 200) {
      console.log('✅ 获取用户信息成功！\n');
    } else {
      console.log('❌ 获取用户信息失败！\n');
    }
  } catch (error) {
    console.error('❌ 测试2失败:', error.message, '\n');
  }

  // 测试3: 未授权访问（不携带token）
  try {
    console.log('测试3: 未授权访问（不携带token）');
    console.log('----------------------------------------');
    
    console.log('请求: GET /api/koi/sysLoginUser/getLoginUserInfo');
    console.log('Authorization: (未携带)');
    
    const unauthorizedRes = await request(
      'GET',
      '/api/koi/sysLoginUser/getLoginUserInfo'
    );
    
    console.log(`响应状态: ${unauthorizedRes.statusCode}`);
    console.log('响应数据:', JSON.stringify(unauthorizedRes.body, null, 2));
    
    if (unauthorizedRes.statusCode === 401) {
      console.log('✅ 未授权访问被正确拦截！\n');
    } else {
      console.log('❌ 未授权访问应该返回401！\n');
    }
  } catch (error) {
    console.error('❌ 测试3失败:', error.message, '\n');
  }

  // 测试4: 测试接口（验证JWT认证）
  try {
    console.log('测试4: 测试接口（验证JWT认证）');
    console.log('----------------------------------------');
    
    console.log('请求: GET /api/auth/profile');
    console.log(`Authorization: Bearer ${token.substring(0, 30)}...`);
    
    const profileRes = await request(
      'GET',
      '/api/auth/profile',
      null,
      { Authorization: `Bearer ${token}` }
    );
    
    console.log(`响应状态: ${profileRes.statusCode}`);
    console.log('响应数据:', JSON.stringify(profileRes.body, null, 2));
    
    if (profileRes.statusCode === 200) {
      console.log('✅ JWT认证测试成功！\n');
    } else {
      console.log('❌ JWT认证测试失败！\n');
    }
  } catch (error) {
    console.error('❌ 测试4失败:', error.message, '\n');
  }

  // 测试5: 错误的用户名或密码
  try {
    console.log('测试5: 错误的用户名或密码');
    console.log('----------------------------------------');
    
    const wrongLoginData = {
      loginName: 'wronguser',
      password: 'wrongpass',
    };
    
    console.log('请求: POST /api/auth/login');
    console.log('数据:', JSON.stringify(wrongLoginData, null, 2));
    
    const wrongLoginRes = await request('POST', '/api/auth/login', wrongLoginData);
    
    console.log(`响应状态: ${wrongLoginRes.statusCode}`);
    console.log('响应数据:', JSON.stringify(wrongLoginRes.body, null, 2));
    
    if (wrongLoginRes.statusCode === 401) {
      console.log('✅ 错误凭据被正确拦截！\n');
    } else {
      console.log('❌ 错误凭据应该返回401！\n');
    }
  } catch (error) {
    console.error('❌ 测试5失败:', error.message, '\n');
  }

  console.log('========================================');
  console.log('🎉 测试完成！');
  console.log('========================================');
}

// 运行测试
runTests().catch(console.error);

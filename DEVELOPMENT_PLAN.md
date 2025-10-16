# uCode Generator 前后端对接开发计划

> **项目目标**: 完善后端API接口,实现前后端完整对接
> **开始时间**: 2025-10-16
> **预计周期**: 分5个阶段完成

---

## 📊 项目概览

### 当前状态
- ✅ 前端: Vue3完整项目,使用Mock数据
- ⚠️ 后端: NestJS基础框架,仅实现User和Role两个基础模块
- ❌ 缺少: 9个业务模块 + 认证系统 + 80+个API接口

### 目标成果
- ✅ 完整的后端API服务 (11个模块)
- ✅ JWT认证授权系统
- ✅ 前后端完整对接
- ✅ 所有功能测试通过

---

## 🎯 阶段一: 基础架构完善

### 目标
搭建项目通用基础设施,为后续模块开发做准备

### 任务清单

#### 1.1 创建通用DTO和响应格式
**文件**: `src/common/dto/`

- [ ] `common-response.dto.ts` - 统一响应格式 `{status, msg, data}`
- [ ] `pagination.dto.ts` - 分页请求参数 `{pageNo, pageSize}`
- [ ] `pagination-response.dto.ts` - 分页响应格式

#### 1.2 创建响应拦截器
**文件**: `src/common/interceptors/transform.interceptor.ts`

- [ ] 统一响应格式拦截器
- [ ] 在`main.ts`中注册

#### 1.3 创建认证授权模块
**文件**: `src/modules/auth/`

- [ ] 安装依赖: `@nestjs/jwt @nestjs/passport passport passport-jwt bcrypt`
- [ ] 创建Auth模块完整结构
- [ ] 实现 `POST /auth/login` 登录接口
- [ ] 实现 `GET /koi/sysLoginUser/getLoginUserInfo` 获取用户信息
- [ ] JWT守卫和策略配置

#### 验收标准
- ✅ 登录接口返回JWT token
- ✅ 受保护的接口需要token才能访问
- ✅ 响应格式符合前端期望

---

## 🎯 阶段二: 完善User和Role模块

### 目标
扩展User和Role模块,添加前端需要的所有接口

### 任务清单

#### 2.1 扩展User实体
- [ ] 添加字段: loginName, nickname, email, phone, sex, avatar, status, deptId, postIds, roleIds, remark

#### 2.2 完善User接口 (8个)
- [ ] `GET /koi/sysLoginUser/listPage` - 分页查询
- [ ] `GET /koi/sysLoginUser/getById/:id` - 查询
- [ ] `POST /koi/sysLoginUser/add` - 添加
- [ ] `POST /koi/sysLoginUser/update` - 更新
- [ ] `POST /koi/sysLoginUser/deleteById/:id` - 删除
- [ ] `POST /koi/sysLoginUser/batchDelete` - 批量删除
- [ ] `POST /koi/sysLoginUser/updateStatus/:id/:status` - 更新状态

#### 2.3 扩展Role实体
- [ ] 添加字段: roleCode, roleName, roleSort, dataScope, menuIds, deptIds, remark

#### 2.4 完善Role接口 (9个)
- [ ] `GET /koi/sysRole/listPage` - 分页查询
- [ ] `GET /koi/sysRole/getById/:id` - 查询
- [ ] `GET /koi/sysRole/listNormalRole/:userId` - 正常角色列表
- [ ] `POST /koi/sysRole/add` - 添加
- [ ] `POST /koi/sysRole/update` - 更新
- [ ] `POST /koi/sysRole/deleteById/:id` - 删除
- [ ] `POST /koi/sysRole/batchDelete` - 批量删除
- [ ] `POST /koi/sysRole/updateStatus/:id/:status` - 更新状态
- [ ] `POST /koi/sysRole/assignUserRole` - 分配用户角色

#### 验收标准
- ✅ User模块8个接口正常
- ✅ Role模块9个接口正常
- ✅ 分页、批量删除、状态更新功能正常

---

## 🎯 阶段三: 核心业务模块

### 目标
创建Menu、Dept、Post三个核心业务模块

### 3.1 Menu菜单模块 (13个接口)
**实体字段**: menuId, menuName, parentId, menuType, path, name, component, icon, isHide, isLink, isKeepAlive, isFull, isAffix, redirect, orderNum, status, spread

- [ ] `GET /koi/sysMenu/list` - 列表查询
- [ ] `GET /koi/sysMenu/cascaderList` - 级联下拉框
- [ ] `GET /koi/sysMenu/listRouters/:id` - 用户路由菜单
- [ ] `GET /koi/sysMenu/listMenuNormal` - 正常菜单
- [ ] `GET /koi/sysMenu/listMenuIdsByRoleId/:id` - 角色菜单ID
- [ ] `GET /koi/sysMenu/getById/:id` - 查询
- [ ] `POST /koi/sysMenu/add` - 添加
- [ ] `POST /koi/sysMenu/update` - 更新
- [ ] `POST /koi/sysMenu/deleteById/:id` - 删除
- [ ] `POST /koi/sysMenu/batchDelete` - 批量删除
- [ ] `POST /koi/sysMenu/updateStatus/:id/:status` - 更新状态
- [ ] `POST /koi/sysMenu/updateSpread/:id/:spread` - 更新展开
- [ ] `POST /koi/sysMenu/saveRoleMenu/:roleId/:menuIds` - 保存角色菜单

### 3.2 Dept部门模块 (9个接口)
**实体字段**: deptId, parentId, deptName, orderNum, leader, phone, email, status, spread

- [ ] `GET /koi/sysDept/list` - 列表查询
- [ ] `GET /koi/sysDept/cascaderList` - 级联下拉框
- [ ] `GET /koi/sysDept/getById/:id` - 查询
- [ ] `POST /koi/sysDept/add` - 添加
- [ ] `POST /koi/sysDept/update` - 更新
- [ ] `POST /koi/sysDept/deleteById/:id` - 删除
- [ ] `POST /koi/sysDept/batchDelete` - 批量删除
- [ ] `POST /koi/sysDept/updateStatus/:id/:status` - 更新状态
- [ ] `POST /koi/sysDept/updateSpread/:id/:spread` - 更新展开

### 3.3 Post岗位模块 (7个接口)
**实体字段**: postId, postCode, postName, postSort, status, remark

- [ ] `GET /koi/sysPost/listPage` - 分页查询
- [ ] `GET /koi/sysPost/getById/:id` - 查询
- [ ] `POST /koi/sysPost/add` - 添加
- [ ] `POST /koi/sysPost/update` - 更新
- [ ] `POST /koi/sysPost/deleteById/:id` - 删除
- [ ] `POST /koi/sysPost/batchDelete` - 批量删除
- [ ] `POST /koi/sysPost/updateStatus/:id/:status` - 更新状态

#### 验收标准
- ✅ 三个模块所有接口正常
- ✅ 级联、树形结构数据正确

---

## 🎯 阶段四: 字典和通知模块

### 4.1 DictType字典类型模块 (8个接口)
**实体字段**: dictId, dictName, dictType, status, remark

### 4.2 DictData字典数据模块 (8个接口)
**实体字段**: dictCode, dictSort, dictLabel, dictValue, dictType, cssClass, listClass, isDefault, status, remark

- [ ] 包含 `GET /koi/sysDictData/listDataByType/:dictType` 根据类型查询

### 4.3 Notice通知公告模块 (7个接口)
**实体字段**: noticeId, noticeTitle, noticeType, noticeContent, status, createBy, remark

#### 验收标准
- ✅ 字典类型和数据关联正确
- ✅ 所有接口正常工作

---

## 🎯 阶段五: 日志模块和前端对接

### 5.1 LoginLog登录日志模块 (4个接口)
**实体字段**: infoId, loginName, ipaddr, loginLocation, browser, os, status, msg, loginTime

- [ ] 集成到登录流程自动记录

### 5.2 OperLog操作日志模块 (5个接口)
**实体字段**: operId, title, businessType, method, requestMethod, operatorType, operName, deptName, operUrl, operIp, operLocation, operParam, jsonResult, status, errorMsg, operTime

- [ ] 包含 `GET /koi/sysOperLog/getDetailById/:id` 查询详情
- [ ] 创建 `@OperLog` 装饰器自动记录日志

### 5.3 前端配置修改
- [ ] 修改 `.env.development` 中 `VITE_SERVER = 'http://localhost:3000'`
- [ ] 禁用mock: `viteMockServe({ enable: false })`
- [ ] 配置代理转发

### 5.4 初始化测试数据
- [ ] 创建种子数据脚本
- [ ] 初始化管理员用户(用户名:koi, 密码:123456)
- [ ] 初始化角色、菜单、部门等基础数据

### 5.5 完整功能测试
- [ ] 登录认证测试
- [ ] 用户管理测试(增删改查)
- [ ] 角色管理测试
- [ ] 菜单管理测试
- [ ] 部门管理测试
- [ ] 岗位管理测试
- [ ] 字典管理测试
- [ ] 通知公告测试
- [ ] 日志查询测试

#### 验收标准
- ✅ 前端成功连接后端API
- ✅ 所有功能页面正常运行
- ✅ 无控制台错误

---

## 📋 技术规范

### API规范
1. 路由前缀: `/koi/模块名/` 或 `/auth/`
2. 响应格式: `{status: 200, msg: "成功", data: {}}`
3. 分页参数: `pageNo`, `pageSize`

### 数据库规范
1. 表命名: 小写+下划线 (如: sys_user)
2. 字段命名: 小写+下划线
3. 时间字段: created_at, updated_at

### 代码规范
1. 类名: PascalCase
2. 方法名: camelCase
3. 文件名: kebab-case
4. 所有public方法必须有注释

---

## 📝 进度追踪

| 阶段 | 状态 | 开始时间 | 完成时间 |
|------|------|---------|---------|
| 阶段一: 基础架构 | ✅ 开发完成 | 2025-10-16 16:12 | 2025-10-16 16:30 |
| 阶段二: User/Role | ⏳ 待开始 | - | - |
| 阶段三: 核心模块 | ⏳ 待开始 | - | - |
| 阶段四: 字典通知 | ⏳ 待开始 | - | - |
| 阶段五: 日志对接 | ⏳ 待开始 | - | - |

---

## 🚀 快速开始

### 启动后端
```bash
cd d:\.aliCould\uCodeGeneratorServe
pnpm install
pnpm run start:dev
```

### 启动前端
```bash
cd d:\.aliCould\uCodeGenerator
pnpm install
pnpm run dev
```

### 访问应用
- 前端: http://localhost:5730
- 后端API: http://localhost:3000/api
- API文档: http://localhost:3000/api-docs

---

**说明**: 每完成一个阶段,必须通过测试验证后才能进入下一阶段

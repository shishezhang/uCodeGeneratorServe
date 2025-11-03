-- ============================================
-- 代码生成器初始数据
-- ============================================

-- 插入默认模板数据

-- 1. NestJS Entity模板
INSERT INTO `gen_template` (`name`, `type`, `category`, `content`, `file_name`, `file_path`, `description`, `status`) VALUES 
('NestJS Entity', 'entity', 'backend', 
'import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from ''typeorm''

@Entity(''{{tableName}}'')
export class {{className}} {
{{#each columns}}
  {{#if isPrimary}}
  @PrimaryGeneratedColumn()
  {{propertyName}}: number
  {{else}}
  @Column({
    {{#if length}}length: {{length}},{{/if}}
    {{#if comment}}comment: ''{{comment}}'',{{/if}}
    {{#if nullable}}nullable: true,{{/if}}
    {{#if defaultValue}}default: {{defaultValue}},{{/if}}
  })
  {{propertyName}}: {{tsType}}
  {{/if}}

{{/each}}
  @CreateDateColumn({ name: ''create_time'' })
  createTime: Date

  @UpdateDateColumn({ name: ''update_time'' })
  updateTime: Date
}
',
'{{pascalCase tableName}}.entity.ts',
'src/modules/{{moduleName}}/entities/',
'NestJS实体类模板',
1);

-- 2. NestJS Service模板
INSERT INTO `gen_template` (`name`, `type`, `category`, `content`, `file_name`, `file_path`, `description`, `status`) VALUES
('NestJS Service', 'service', 'backend',
'import { Injectable } from ''@nestjs/common''
import { InjectRepository } from ''@nestjs/typeorm''
import { Repository } from ''typeorm''
import { {{className}} } from ''./entities/{{pascalCase tableName}}.entity''
import { Create{{className}}Dto } from ''./dto/create-{{kebabCase tableName}}.dto''
import { Update{{className}}Dto } from ''./dto/update-{{kebabCase tableName}}.dto''

@Injectable()
export class {{className}}Service {
  constructor(
    @InjectRepository({{className}})
    private readonly {{camelCase className}}Repository: Repository<{{className}}>,
  ) {}

  async create(createDto: Create{{className}}Dto): Promise<{{className}}> {
    const entity = this.{{camelCase className}}Repository.create(createDto)
    return await this.{{camelCase className}}Repository.save(entity)
  }

  async findAll(): Promise<{{className}}[]> {
    return await this.{{camelCase className}}Repository.find()
  }

  async findOne(id: number): Promise<{{className}}> {
    const entity = await this.{{camelCase className}}Repository.findOne({ where: { id } })
    if (!entity) {
      throw new Error(''{{tableComment}}不存在'')
    }
    return entity
  }

  async update(id: number, updateDto: Update{{className}}Dto): Promise<{{className}}> {
    await this.{{camelCase className}}Repository.update(id, updateDto)
    return this.findOne(id)
  }

  async remove(id: number): Promise<void> {
    await this.{{camelCase className}}Repository.delete(id)
  }
}
',
'{{pascalCase tableName}}.service.ts',
'src/modules/{{moduleName}}/',
'NestJS服务类模板',
1);

-- 3. NestJS Controller模板
INSERT INTO `gen_template` (`name`, `type`, `category`, `content`, `file_name`, `file_path`, `description`, `status`) VALUES
('NestJS Controller', 'controller', 'backend',
'import { Controller, Get, Post, Body, Patch, Param, Delete } from ''@nestjs/common''
import { ApiTags, ApiOperation } from ''@nestjs/swagger''
import { {{className}}Service } from ''./{{kebabCase tableName}}.service''
import { Create{{className}}Dto } from ''./dto/create-{{kebabCase tableName}}.dto''
import { Update{{className}}Dto } from ''./dto/update-{{kebabCase tableName}}.dto''

@ApiTags(''{{tableComment}}'')
@Controller(''{{kebabCase moduleName}}'')
export class {{className}}Controller {
  constructor(private readonly {{camelCase className}}Service: {{className}}Service) {}

  @Post()
  @ApiOperation({ summary: ''创建{{tableComment}}'' })
  create(@Body() createDto: Create{{className}}Dto) {
    return this.{{camelCase className}}Service.create(createDto)
  }

  @Get()
  @ApiOperation({ summary: ''获取{{tableComment}}列表'' })
  findAll() {
    return this.{{camelCase className}}Service.findAll()
  }

  @Get('':id'')
  @ApiOperation({ summary: ''获取{{tableComment}}详情'' })
  findOne(@Param(''id'') id: string) {
    return this.{{camelCase className}}Service.findOne(+id)
  }

  @Patch('':id'')
  @ApiOperation({ summary: ''更新{{tableComment}}'' })
  update(@Param(''id'') id: string, @Body() updateDto: Update{{className}}Dto) {
    return this.{{camelCase className}}Service.update(+id, updateDto)
  }

  @Delete('':id'')
  @ApiOperation({ summary: ''删除{{tableComment}}'' })
  remove(@Param(''id'') id: string) {
    return this.{{camelCase className}}Service.remove(+id)
  }
}
',
'{{pascalCase tableName}}.controller.ts',
'src/modules/{{moduleName}}/',
'NestJS控制器类模板',
1);

-- 4. Vue3组件模板
INSERT INTO `gen_template` (`name`, `type`, `category`, `content`, `file_name`, `file_path`, `description`, `status`) VALUES
('Vue3 CRUD Component', 'vue', 'frontend',
'<template>
  <div class="{{kebabCase moduleName}}-page">
    <KoiSearch :showSearch="showSearch">
      <el-form :inline="true">
{{#each searchColumns}}
        <el-form-item label="{{comment}}" prop="{{propertyName}}">
          <el-input
            v-model="searchParams.{{propertyName}}"
            placeholder="请输入{{comment}}"
            clearable
            style="width: 200px"
          />
        </el-form-item>
{{/each}}
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </KoiSearch>

    <KoiCard>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" icon="Plus" @click="handleAdd">添加</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="danger" icon="Delete" @click="handleBatchDelete" :disabled="multiple">删除</el-button>
        </el-col>
      </el-row>

      <el-table
        v-loading="loading"
        :data="tableData"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="60" />
{{#each displayColumns}}
        <el-table-column prop="{{propertyName}}" label="{{comment}}" {{#if width}}width="{{width}}"{{/if}} />
{{/each}}
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" icon="Edit" @click="handleUpdate(row)">编辑</el-button>
            <el-button type="danger" icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="searchParams.pageNo"
        v-model:page-size="searchParams.pageSize"
        :total="total"
        @current-change="fetchData"
        @size-change="fetchData"
      />
    </KoiCard>
  </div>
</template>

<script setup lang="ts" name="{{pascalCase tableName}}Page">
import { ref, onMounted } from "vue"
import { {{camelCase className}}Api } from "@/api/{{moduleName}}"

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const multiple = ref(true)
const showSearch = ref(true)

const searchParams = ref({
  pageNo: 1,
  pageSize: 10,
{{#each searchColumns}}
  {{propertyName}}: "",
{{/each}}
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await {{camelCase className}}Api.list(searchParams.value)
    tableData.value = res.data.records || res.data.list || res.data
    total.value = res.data.total || 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchParams.value.pageNo = 1
  fetchData()
}

const handleReset = () => {
  searchParams.value = {
    pageNo: 1,
    pageSize: 10,
{{#each searchColumns}}
    {{propertyName}}: "",
{{/each}}
  }
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>
',
'index.vue',
'src/views/{{moduleName}}/{{kebabCase tableName}}/',
'Vue3 CRUD页面组件模板',
1);

-- 5. TypeScript API模板
INSERT INTO `gen_template` (`name`, `type`, `category`, `content`, `file_name`, `file_path`, `description`, `status`) VALUES
('TypeScript API', 'api', 'frontend',
'import request from "@/utils/request"
import type { {{className}} } from "@/types/{{moduleName}}"

export const {{camelCase className}}Api = {
  // 列表查询
  list(params: any) {
    return request.get("/{{kebabCase moduleName}}", { params })
  },
  
  // 根据ID查询
  getById(id: number) {
    return request.get(`/{{kebabCase moduleName}}/${id}`)
  },
  
  // 创建
  create(data: Partial<{{className}}>) {
    return request.post("/{{kebabCase moduleName}}", data)
  },
  
  // 更新
  update(id: number, data: Partial<{{className}}>) {
    return request.patch(`/{{kebabCase moduleName}}/${id}`, data)
  },
  
  // 删除
  delete(id: number) {
    return request.delete(`/{{kebabCase moduleName}}/${id}`)
  },
  
  // 批量删除
  batchDelete(ids: number[]) {
    return request.delete("/{{kebabCase moduleName}}/batch", { data: { ids } })
  }
}
',
'index.ts',
'src/api/{{moduleName}}/',
'TypeScript API接口模板',
1);

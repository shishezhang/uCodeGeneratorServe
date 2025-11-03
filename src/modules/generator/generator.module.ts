import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { DataSourceController } from './datasource/datasource.controller'
import { DataSourceService } from './datasource/datasource.service'
import { DataSource } from './entities/datasource.entity'
import { Template } from './entities/template.entity'
import { GeneratorController } from './generator.controller'
import { GeneratorService } from './generator.service'
import { TemplateService } from './template/template.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([DataSource, Template]),
  ],
  controllers: [
    DataSourceController,
    GeneratorController,
  ],
  providers: [
    DataSourceService,
    TemplateService,
    GeneratorService,
  ],
  exports: [
    DataSourceService,
    TemplateService,
    GeneratorService,
  ],
})
export class GeneratorModule {}

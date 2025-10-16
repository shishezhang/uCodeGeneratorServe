import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto';

/**
 * 更新角色数据传输对象(DTO)
 * 继承自 CreateRoleDto，所有字段都是可选的
 * 支持部分更新
 */
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}

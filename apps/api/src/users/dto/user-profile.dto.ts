import { ApiProperty } from '@nestjs/swagger';
import { USER_ROLES, type UserRole } from '@productos/domain';
import { CompanySummaryDto } from '../../companies/dto/company-summary.dto.js';
import type { User } from '../user.entity.js';

export class UserProfileDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String, example: 'ProductOS Admin' })
  name!: string;

  @ApiProperty({ type: String, example: 'admin@productos.local' })
  email!: string;

  @ApiProperty({ type: String, enum: USER_ROLES, example: 'admin' })
  role!: UserRole;

  @ApiProperty({ type: CompanySummaryDto })
  company!: CompanySummaryDto;

  @ApiProperty({ type: Date, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: Date, format: 'date-time' })
  updatedAt!: Date;

  constructor(user: User) {
    this.id = user.id;
    this.name = user.name;
    this.email = user.email;
    this.role = user.role;
    this.company = new CompanySummaryDto(user.company);
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}

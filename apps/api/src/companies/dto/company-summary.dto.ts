import { ApiProperty } from '@nestjs/swagger';
import type { Company } from '../company.entity.js';

export class CompanySummaryDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String, example: 'Northline Studio' })
  name!: string;

  @ApiProperty({ type: String, example: 'northline-studio' })
  slug!: string;

  constructor(company: Pick<Company, 'id' | 'name' | 'slug'>) {
    this.id = company.id;
    this.name = company.name;
    this.slug = company.slug;
  }
}

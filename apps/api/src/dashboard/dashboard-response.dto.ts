import { ApiProperty } from '@nestjs/swagger';
import { PRODUCT_STATUSES, type ProductStatus } from '@productos/domain';
import type { Company } from '../companies/company.entity.js';
import type { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import type { Product } from '../products/product.entity.js';

export class DashboardCompanyDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String })
  name!: string;

  @ApiProperty({ type: String })
  slug!: string;

  constructor(company: Pick<Company, 'id' | 'name' | 'slug'>) {
    this.id = company.id;
    this.name = company.name;
    this.slug = company.slug;
  }
}

export class DashboardStatsDto {
  @ApiProperty({ type: Number })
  totalProducts!: number;

  @ApiProperty({ type: Number })
  totalComponents!: number;

  @ApiProperty({ type: Number })
  totalSuppliers!: number;

  @ApiProperty({ type: Number })
  totalMaterials!: number;

  @ApiProperty({ type: Number })
  productsWithPublishedPassports!: number;
}

export class DashboardProductDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String })
  name!: string;

  @ApiProperty({ type: String })
  sku!: string;

  @ApiProperty({ type: String })
  category!: string;

  @ApiProperty({ type: String, enum: PRODUCT_STATUSES })
  status!: ProductStatus;

  @ApiProperty({ type: Date, format: 'date-time' })
  updatedAt!: Date;

  constructor(product: Product) {
    this.id = product.id;
    this.name = product.name;
    this.sku = product.sku;
    this.category = product.category;
    this.status = product.status;
    this.updatedAt = product.updatedAt;
  }
}

export class DashboardActivityDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String })
  eventType!: string;

  @ApiProperty({ type: String })
  entityType!: string;

  @ApiProperty({ type: String, format: 'uuid' })
  entityId!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: Date, format: 'date-time' })
  occurredAt!: Date;

  constructor(event: LifecycleEvent) {
    this.id = event.id;
    this.eventType = event.eventType;
    this.entityType = event.entityType;
    this.entityId = event.entityId;
    this.description = event.description;
    this.occurredAt = event.occurredAt;
  }
}

export class DashboardResponseDto {
  @ApiProperty({ type: DashboardCompanyDto })
  company!: DashboardCompanyDto;

  @ApiProperty({ type: DashboardStatsDto })
  stats!: DashboardStatsDto;

  @ApiProperty({ type: [DashboardProductDto] })
  recentlyUpdatedProducts!: DashboardProductDto[];

  @ApiProperty({ type: [DashboardActivityDto] })
  recentLifecycleActivity!: DashboardActivityDto[];

  @ApiProperty({ type: Date, format: 'date-time' })
  generatedAt!: Date;
}

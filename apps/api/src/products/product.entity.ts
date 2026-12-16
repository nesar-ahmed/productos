import type { ProductStatus } from '@productos/domain';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'products' })
@Index('UQ_products_company_sku', ['companyId', 'sku'], { unique: true })
@Index('IDX_products_company_id', ['companyId'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', name: 'company_id' })
  companyId!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 80 })
  sku!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 160 })
  brand!: string;

  @Column({ type: 'varchar', length: 100 })
  category!: string;

  @Column({ type: 'text', name: 'image_url', nullable: true })
  imageUrl!: string | null;

  @Column({ type: 'varchar', length: 100, name: 'country_of_manufacture' })
  countryOfManufacture!: string;

  @Column({ type: 'date', name: 'production_date', nullable: true })
  productionDate!: string | null;

  @Column({ type: 'varchar', length: 20, default: 'draft' })
  status!: ProductStatus;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;
}

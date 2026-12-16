import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Company } from '../companies/company.entity.js';
import { Component } from '../components/component.entity.js';
import { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import { Material } from '../materials/material.entity.js';
import { Passport } from '../passports/passport.entity.js';
import { Product } from '../products/product.entity.js';
import { Supplier } from '../suppliers/supplier.entity.js';
import {
  DashboardActivityDto,
  DashboardCompanyDto,
  DashboardProductDto,
  DashboardResponseDto,
} from './dashboard-response.dto.js';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Component)
    private readonly componentsRepository: Repository<Component>,
    @InjectRepository(Supplier)
    private readonly suppliersRepository: Repository<Supplier>,
    @InjectRepository(Material)
    private readonly materialsRepository: Repository<Material>,
    @InjectRepository(Passport)
    private readonly passportsRepository: Repository<Passport>,
    @InjectRepository(LifecycleEvent)
    private readonly lifecycleEventsRepository: Repository<LifecycleEvent>,
  ) {}

  async getDashboard(
    company: Pick<Company, 'id' | 'name' | 'slug'>,
  ): Promise<DashboardResponseDto> {
    const companyId = company.id;

    const [
      totalProducts,
      totalComponents,
      totalSuppliers,
      totalMaterials,
      passportCounts,
      recentProducts,
      recentEvents,
    ] = await Promise.all([
      this.productsRepository.count({ where: { companyId } }),
      this.componentsRepository.count({ where: { companyId } }),
      this.suppliersRepository.count({ where: { companyId } }),
      this.materialsRepository.count({ where: { companyId } }),
      this.passportsRepository
        .createQueryBuilder('passport')
        .select('COUNT(DISTINCT passport.productId)', 'count')
        .where('passport.companyId = :companyId', { companyId })
        .getRawOne<{ count: string }>(),
      this.productsRepository.find({
        where: { companyId },
        order: { updatedAt: 'DESC', name: 'ASC' },
        take: 6,
      }),
      this.lifecycleEventsRepository.find({
        where: { companyId },
        order: { occurredAt: 'DESC' },
        take: 8,
      }),
    ]);

    return {
      company: new DashboardCompanyDto(company),
      stats: {
        totalProducts,
        totalComponents,
        totalSuppliers,
        totalMaterials,
        productsWithPublishedPassports: Number(passportCounts?.count ?? 0),
      },
      recentlyUpdatedProducts: recentProducts.map((product) => new DashboardProductDto(product)),
      recentLifecycleActivity: recentEvents.map((event) => new DashboardActivityDto(event)),
      generatedAt: new Date(),
    };
  }
}

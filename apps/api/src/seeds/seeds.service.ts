import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import type { UserRole } from '@productos/domain';
import { DataSource, Repository } from 'typeorm';
import { CompaniesService } from '../companies/companies.service.js';
import type { Company } from '../companies/company.entity.js';
import { Component } from '../components/component.entity.js';
import { hashPassword } from '../common/password.util.js';
import { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import { Material } from '../materials/material.entity.js';
import { Passport } from '../passports/passport.entity.js';
import { Product } from '../products/product.entity.js';
import { Supplier } from '../suppliers/supplier.entity.js';
import { UsersService } from '../users/users.service.js';
import { SEED_COMPANY_DATA, type SeedCompanyData } from './seed-data.js';

interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companySlug: string;
}

@Injectable()
export class SeedsService {
  private readonly logger = new Logger(SeedsService.name);

  constructor(
    private readonly companiesService: CompaniesService,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(Supplier)
    private readonly suppliersRepository: Repository<Supplier>,
    @InjectRepository(Material)
    private readonly materialsRepository: Repository<Material>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Component)
    private readonly componentsRepository: Repository<Component>,
    @InjectRepository(Passport)
    private readonly passportsRepository: Repository<Passport>,
    @InjectRepository(LifecycleEvent)
    private readonly lifecycleEventsRepository: Repository<LifecycleEvent>,
  ) {}

  async seed(): Promise<void> {
    const now = new Date();
    const companies = new Map<string, Company>();

    for (const blueprint of SEED_COMPANY_DATA) {
      const company = await this.companiesService.ensure(blueprint.name, blueprint.slug);
      companies.set(blueprint.slug, company);
    }

    await this.seedUsers(companies);

    for (const blueprint of SEED_COMPANY_DATA) {
      const company = companies.get(blueprint.slug);
      if (!company) {
        throw new Error(`Seed company ${blueprint.slug} was not created`);
      }
      await this.seedCompanyData(company, blueprint, now);
    }
  }

  private async seedUsers(companies: Map<string, Company>): Promise<void> {
    const seedUsers: SeedUser[] = [
      {
        name: this.configService.get<string>('SEED_ADMIN_NAME') ?? 'ProductOS Admin',
        email: this.configService.get<string>('SEED_ADMIN_EMAIL') ?? 'admin@productos.local',
        password: this.configService.get<string>('SEED_ADMIN_PASSWORD') || 'fake-admin-password',
        role: 'admin',
        companySlug: 'northline-studio',
      },
      {
        name: this.configService.get<string>('SEED_DEMO_NAME') ?? 'Demo Manufacturer',
        email: this.configService.get<string>('SEED_DEMO_EMAIL') ?? 'demo@productos.local',
        password: this.configService.get<string>('SEED_DEMO_PASSWORD') || 'fake-demo-password',
        role: 'member',
        companySlug: 'atelier-verde',
      },
    ];

    for (const seedUser of seedUsers) {
      const company = companies.get(seedUser.companySlug);
      if (!company) {
        throw new Error(`Seed company ${seedUser.companySlug} was not created`);
      }

      const existingUser = await this.usersService.findByEmail(seedUser.email);

      if (existingUser) {
        const needsUpdate =
          existingUser.companyId !== company.id ||
          existingUser.role !== seedUser.role ||
          existingUser.name !== seedUser.name;

        if (needsUpdate) {
          await this.usersService.update(existingUser.id, {
            name: seedUser.name,
            role: seedUser.role,
            companyId: company.id,
          });
          this.logger.log(`Updated seed user ${seedUser.email} in company ${seedUser.companySlug}`);
        } else {
          this.logger.log(`User ${seedUser.email} already exists, skipping`);
        }
        continue;
      }

      const passwordHash = await hashPassword(seedUser.password);
      await this.usersService.create({
        name: seedUser.name,
        email: seedUser.email,
        passwordHash,
        role: seedUser.role,
        companyId: company.id,
      });

      this.logger.log(`Seeded ${seedUser.role} user ${seedUser.email} in ${company.name}`);
    }
  }

  private async seedCompanyData(
    company: Company,
    blueprint: SeedCompanyData,
    now: Date,
  ): Promise<void> {
    const existingProducts = await this.productsRepository.count({
      where: { companyId: company.id },
    });

    if (existingProducts > 0) {
      this.logger.log(`Company ${company.name} already has seed data, skipping`);
      return;
    }

    const supplierIds = new Map<string, string>();
    for (const supplierData of blueprint.suppliers) {
      const supplier = await this.suppliersRepository.save(
        this.suppliersRepository.create({
          companyId: company.id,
          name: supplierData.name,
          country: supplierData.country,
          contactName: supplierData.contactName,
          contactEmail: supplierData.contactEmail,
          contactPhone: supplierData.contactPhone,
          status: supplierData.status,
        }),
      );
      supplierIds.set(supplierData.key, supplier.id);
    }

    const materialIds = new Map<string, string>();
    for (const materialData of blueprint.materials) {
      const material = await this.materialsRepository.save(
        this.materialsRepository.create({
          companyId: company.id,
          name: materialData.name,
          category: materialData.category,
          description: materialData.description,
          countryOfOrigin: materialData.countryOfOrigin,
          composition: materialData.composition,
          recyclabilityInfo: materialData.recyclabilityInfo,
        }),
      );
      materialIds.set(materialData.key, material.id);
    }

    const productIds = new Map<string, string>();
    const componentIds = new Map<string, string>();
    const hourMs = 60 * 60 * 1000;

    for (const productData of blueprint.products) {
      const product = await this.productsRepository.save(
        this.productsRepository.create({
          companyId: company.id,
          name: productData.name,
          sku: productData.sku,
          description: productData.description,
          brand: productData.brand,
          category: productData.category,
          imageUrl: productData.imageUrl,
          countryOfManufacture: productData.countryOfManufacture,
          productionDate: productData.productionDate,
          status: productData.status,
        }),
      );

      const createdAt = new Date(now.getTime() - productData.createdHoursAgo * hourMs);
      const updatedAt = new Date(now.getTime() - productData.updatedHoursAgo * hourMs);
      await this.dataSource.query(
        'UPDATE "products" SET "created_at" = $1, "updated_at" = $2 WHERE "id" = $3',
        [createdAt, updatedAt, product.id],
      );

      productIds.set(productData.key, product.id);

      for (const componentData of productData.components) {
        const materialId = componentData.materialKey
          ? (materialIds.get(componentData.materialKey) ?? null)
          : null;
        const supplierId = componentData.supplierKey
          ? (supplierIds.get(componentData.supplierKey) ?? null)
          : null;

        const component = await this.componentsRepository.save(
          this.componentsRepository.create({
            companyId: company.id,
            productId: product.id,
            name: componentData.name,
            description: componentData.description,
            quantity: componentData.quantity,
            unit: componentData.unit,
            countryOfOrigin: componentData.countryOfOrigin,
            materialId,
            supplierId,
          }),
        );
        componentIds.set(`${productData.key}/${componentData.name}`, component.id);
      }

      for (const passportData of productData.passports) {
        await this.passportsRepository.save(
          this.passportsRepository.create({
            companyId: company.id,
            productId: product.id,
            publicId: randomUUID().replaceAll('-', ''),
            version: passportData.version,
            publishedAt: new Date(now.getTime() - passportData.publishedHoursAgo * hourMs),
          }),
        );
      }
    }

    for (const eventData of blueprint.events) {
      const entityId =
        eventData.entityType === 'product'
          ? productIds.get(eventData.entityKey)
          : componentIds.get(eventData.entityKey);

      if (!entityId) {
        throw new Error(`Seed event entity ${eventData.entityKey} was not found`);
      }

      const event = await this.lifecycleEventsRepository.save(
        this.lifecycleEventsRepository.create({
          companyId: company.id,
          eventType: eventData.eventType,
          entityType: eventData.entityType,
          entityId,
          description: eventData.description,
          beforeState: eventData.beforeState ?? null,
          afterState: eventData.afterState ?? null,
        }),
      );

      const occurredAt = new Date(now.getTime() - eventData.occurredHoursAgo * hourMs);
      await this.dataSource.query(
        'UPDATE "lifecycle_events" SET "occurred_at" = $1 WHERE "id" = $2',
        [occurredAt, event.id],
      );
    }

    this.logger.log(
      `Seeded ${blueprint.products.length} products for ${company.name} with ${blueprint.suppliers.length} suppliers and ${blueprint.materials.length} materials`,
    );
  }
}

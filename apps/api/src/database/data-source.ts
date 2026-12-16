import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { Company } from '../companies/company.entity.js';
import { Component } from '../components/component.entity.js';
import { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import { Material } from '../materials/material.entity.js';
import { Passport } from '../passports/passport.entity.js';
import { Product } from '../products/product.entity.js';
import { Supplier } from '../suppliers/supplier.entity.js';
import { User } from '../users/user.entity.js';
import { CreateUsersTable1797452872967 } from './migrations/1797452872967-CreateUsersTable.js';
import { CreateCompaniesAndDashboardTables1797453500000 } from './migrations/1797453500000-CreateCompaniesAndDashboardTables.js';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
process.loadEnvFile(envPath);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run database commands');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [User, Company, Product, Component, Supplier, Material, Passport, LifecycleEvent],
  migrations: [CreateUsersTable1797452872967, CreateCompaniesAndDashboardTables1797453500000],
  synchronize: false,
});

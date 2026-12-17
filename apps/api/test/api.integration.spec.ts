import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/app.setup.js';
import { Company } from '../src/companies/company.entity.js';
import { Component } from '../src/components/component.entity.js';
import { LifecycleEvent } from '../src/lifecycle/lifecycle-event.entity.js';
import { Material } from '../src/materials/material.entity.js';
import { Passport } from '../src/passports/passport.entity.js';
import { Product } from '../src/products/product.entity.js';
import { Supplier } from '../src/suppliers/supplier.entity.js';

interface AuthResponseBody {
  accessToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    company: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

interface ErrorResponseBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}

interface DashboardResponseBody {
  company: { id: string; name: string; slug: string };
  stats: {
    totalProducts: number;
    totalComponents: number;
    totalSuppliers: number;
    totalMaterials: number;
    productsWithPublishedPassports: number;
  };
  recentlyUpdatedProducts: Array<{
    id: string;
    name: string;
    sku: string;
    status: string;
  }>;
  recentLifecycleActivity: Array<{
    id: string;
    eventType: string;
    entityType: string;
    entityId: string;
    description: string;
  }>;
}

interface ApiResult<T> {
  status: number;
  body: T;
}

describe('ProductOS API integration', () => {
  let app: INestApplication;
  let baseUrl: string;
  let dataSource: DataSource;
  const createdCompanyIds: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApplication(app);
    await app.listen(0, '127.0.0.1');

    const server = app.getHttpServer() as { address(): AddressInfo | string | null };
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Unable to determine integration test server address');
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
    dataSource = app.get(DataSource);
  });

  afterAll(async () => {
    try {
      if (createdCompanyIds.length > 0) {
        await dataSource.getRepository(Company).delete(createdCompanyIds);
      }
    } finally {
      if (app) {
        await app.close();
      }
    }
  });

  async function api<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
    });
    const text = await response.text();
    let body: unknown = null;

    if (text.length > 0) {
      try {
        body = JSON.parse(text);
      } catch {
        body = text;
      }
    }

    return { status: response.status, body: body as T };
  }

  async function registerCompany(label: string): Promise<{
    response: ApiResult<AuthResponseBody | ErrorResponseBody>;
    email: string;
    companyName: string;
    password: string;
    payload: {
      name: string;
      companyName: string;
      email: string;
      password: string;
    };
  }> {
    const suffix = randomUUID().slice(0, 8);
    const companyName = `Integration ${label} ${suffix}`;
    const email = `integration-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${suffix}@example.com`;
    const password = 'fake-integration-password';
    const payload = {
      name: `Integration ${label} User`,
      companyName,
      email,
      password,
    };

    const response = await api<AuthResponseBody | ErrorResponseBody>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (response.status === 201) {
      const authBody = response.body as AuthResponseBody;
      createdCompanyIds.push(authBody.user.company.id);
    }

    return { response, email, companyName, password, payload };
  }

  it('exposes health and OpenAPI documentation endpoints', async () => {
    const health = await api<{ status: string; service: string }>('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ status: 'ok', service: 'productos-api' });

    const docs = await api<{ paths: Record<string, unknown> }>('/docs-json');
    expect(docs.status).toBe(200);
    expect(Object.keys(docs.body.paths)).toEqual(
      expect.arrayContaining([
        '/api/health',
        '/api/auth/register',
        '/api/auth/login',
        '/api/auth/profile',
        '/api/dashboard',
      ]),
    );
  });

  it('registers a company admin, validates input, logs in and returns guarded profile', async () => {
    const registration = await registerCompany('Auth');
    expect(registration.response.status).toBe(201);

    const authBody = registration.response.body as AuthResponseBody;
    expect(authBody.accessToken).toBeTruthy();
    expect(authBody.user).toMatchObject({
      name: 'Integration Auth User',
      email: registration.email,
      role: 'admin',
      company: { name: registration.companyName },
    });
    expect(authBody.user).not.toHaveProperty('passwordHash');

    const profileWithoutToken = await api<ErrorResponseBody>('/api/auth/profile');
    expect(profileWithoutToken.status).toBe(401);

    const profile = await api<AuthResponseBody['user']>('/api/auth/profile', {
      headers: { Authorization: `Bearer ${authBody.accessToken}` },
    });
    expect(profile.status).toBe(200);
    expect(profile.body).toMatchObject({
      id: authBody.user.id,
      email: registration.email,
      role: 'admin',
      company: { id: authBody.user.company.id, name: registration.companyName },
    });
    expect(profile.body).not.toHaveProperty('passwordHash');

    const duplicate = await api<ErrorResponseBody>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(registration.payload),
    });
    expect(duplicate.status).toBe(409);

    const login = await api<AuthResponseBody>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: registration.email,
        password: registration.password,
      }),
    });
    expect(login.status).toBe(200);
    expect(login.body.user.id).toBe(authBody.user.id);
    expect(login.body.accessToken).toBeTruthy();

    const invalidPassword = `${registration.password}-wrong`;
    const invalidLogin = await api<ErrorResponseBody>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: registration.email,
        password: invalidPassword,
      }),
    });
    expect(invalidLogin.status).toBe(401);

    const invalidRegistration = await api<ErrorResponseBody>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'A',
        companyName: '',
        email: 'not-an-email',
        password: 'short',
      }),
    });
    expect(invalidRegistration.status).toBe(400);
    expect(invalidRegistration.body.message).toBeDefined();

    const unexpectedField = await api<ErrorResponseBody>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...registration.payload,
        email: `extra-${registration.email}`,
        unexpected: 'should-be-rejected',
      }),
    });
    expect(unexpectedField.status).toBe(400);
  });

  it('scopes dashboard metrics, products and lifecycle activity to the authenticated company', async () => {
    const companyA = await registerCompany('Dashboard A');
    const companyB = await registerCompany('Dashboard B');
    expect(companyA.response.status).toBe(201);
    expect(companyB.response.status).toBe(201);

    const authA = companyA.response.body as AuthResponseBody;
    const authB = companyB.response.body as AuthResponseBody;
    const companyAId = authA.user.company.id;
    const companyBId = authB.user.company.id;
    const suffix = randomUUID().slice(0, 8);

    const supplier = await dataSource.getRepository(Supplier).save(
      dataSource.getRepository(Supplier).create({
        companyId: companyAId,
        name: `Integration Supplier ${suffix}`,
        country: 'Portugal',
        contactName: 'Integration Contact',
        contactEmail: 'supplier@example.com',
        contactPhone: '+351 200 000 000',
        status: 'active',
      }),
    );

    const material = await dataSource.getRepository(Material).save(
      dataSource.getRepository(Material).create({
        companyId: companyAId,
        name: `Integration Material ${suffix}`,
        category: 'Metal',
        description: 'Integration test material',
        countryOfOrigin: 'Portugal',
        composition: '100% test alloy',
        recyclabilityInfo: 'Recyclable',
      }),
    );

    const productRepository = dataSource.getRepository(Product);
    const lamp = await productRepository.save(
      productRepository.create({
        companyId: companyAId,
        name: `Integration Lamp ${suffix}`,
        sku: `LAMP-${suffix}`,
        description: 'Integration test product',
        brand: 'Integration Brand',
        category: 'Lighting',
        imageUrl: null,
        countryOfManufacture: 'Portugal',
        productionDate: '2026-01-01',
        status: 'active',
      }),
    );
    const draftProduct = await productRepository.save(
      productRepository.create({
        companyId: companyAId,
        name: `Integration Draft ${suffix}`,
        sku: `DRAFT-${suffix}`,
        description: null,
        brand: 'Integration Brand',
        category: 'Lighting',
        imageUrl: null,
        countryOfManufacture: 'Portugal',
        productionDate: null,
        status: 'draft',
      }),
    );

    const componentRepository = dataSource.getRepository(Component);
    await componentRepository.save([
      componentRepository.create({
        companyId: companyAId,
        productId: lamp.id,
        name: `Lamp housing ${suffix}`,
        description: null,
        quantity: 1,
        unit: 'unit',
        countryOfOrigin: 'Portugal',
        materialId: material.id,
        supplierId: supplier.id,
      }),
      componentRepository.create({
        companyId: companyAId,
        productId: lamp.id,
        name: `Lamp LED module ${suffix}`,
        description: null,
        quantity: 1,
        unit: 'unit',
        countryOfOrigin: 'Portugal',
        materialId: null,
        supplierId: supplier.id,
      }),
    ]);

    const passportRepository = dataSource.getRepository(Passport);
    await passportRepository.save([
      passportRepository.create({
        companyId: companyAId,
        productId: lamp.id,
        publicId: randomUUID().replaceAll('-', ''),
        version: 1,
        publishedAt: new Date(),
      }),
      passportRepository.create({
        companyId: companyAId,
        productId: lamp.id,
        publicId: randomUUID().replaceAll('-', ''),
        version: 2,
        publishedAt: new Date(),
      }),
    ]);

    const eventRepository = dataSource.getRepository(LifecycleEvent);
    await eventRepository.save(
      eventRepository.create({
        companyId: companyAId,
        eventType: 'product.created',
        entityType: 'product',
        entityId: lamp.id,
        description: `Created ${lamp.name}`,
        beforeState: null,
        afterState: { status: 'active' },
      }),
    );

    const dashboardA = await api<DashboardResponseBody>('/api/dashboard', {
      headers: { Authorization: `Bearer ${authA.accessToken}` },
    });
    expect(dashboardA.status).toBe(200);
    expect(dashboardA.body.company).toMatchObject({ id: companyAId });
    expect(dashboardA.body.stats).toEqual({
      totalProducts: 2,
      totalComponents: 2,
      totalSuppliers: 1,
      totalMaterials: 1,
      productsWithPublishedPassports: 1,
    });
    expect(dashboardA.body.recentlyUpdatedProducts.map((product) => product.name)).toEqual(
      expect.arrayContaining([lamp.name, draftProduct.name]),
    );
    expect(dashboardA.body.recentLifecycleActivity).toHaveLength(1);
    expect(dashboardA.body.recentLifecycleActivity[0]).toMatchObject({
      eventType: 'product.created',
      entityType: 'product',
      entityId: lamp.id,
      description: `Created ${lamp.name}`,
    });

    const dashboardB = await api<DashboardResponseBody>('/api/dashboard', {
      headers: { Authorization: `Bearer ${authB.accessToken}` },
    });
    expect(dashboardB.status).toBe(200);
    expect(dashboardB.body.company).toMatchObject({ id: companyBId });
    expect(dashboardB.body.stats).toEqual({
      totalProducts: 0,
      totalComponents: 0,
      totalSuppliers: 0,
      totalMaterials: 0,
      productsWithPublishedPassports: 0,
    });
    expect(dashboardB.body.recentlyUpdatedProducts).toEqual([]);
    expect(dashboardB.body.recentLifecycleActivity).toEqual([]);

    const unauthenticatedDashboard = await api<ErrorResponseBody>('/api/dashboard');
    expect(unauthenticatedDashboard.status).toBe(401);
  });
});

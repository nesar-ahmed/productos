import { randomUUID } from 'node:crypto';
import type { ConfigService } from '@nestjs/config';
import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import type { CompaniesService } from '../companies/companies.service.js';
import type { Company } from '../companies/company.entity.js';
import type { CreateUserData, UsersService } from '../users/users.service.js';
import { SeedsService } from './seeds.service.js';

function makeFakeRepo(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    create: vi.fn((input: unknown) => input),
    save: vi.fn(async (input: Record<string, unknown>) => ({
      id: randomUUID(),
      ...input,
    })),
    count: vi.fn().mockResolvedValue(0),
    ...extra,
  };
}

describe('SeedsService', () => {
  it('creates company-scoped seed users and data idempotently', async () => {
    const existingEmails = new Set<string>();
    const seededCompanyIds = new Set<string>();

    const companiesService = {
      ensure: vi.fn(async (name: string, slug: string): Promise<Company> => ({
        id: `company-${slug}`,
        name,
        slug,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    } as unknown as CompaniesService;

    const usersService = {
      findByEmail: vi.fn().mockImplementation(async (email: string) => {
        return existingEmails.has(email.toLowerCase()) ? { email } : null;
      }),
      update: vi.fn(),
      create: vi.fn().mockImplementation(async (data: CreateUserData) => {
        if (!data.companyId) {
          throw new Error('Expected companyId on seed user');
        }
        existingEmails.add(data.email.toLowerCase());
        return data;
      }),
    } as unknown as UsersService;

    const configService = {
      get: vi.fn().mockReturnValue(undefined),
    } as unknown as ConfigService;

    const dataSource = {
      query: vi.fn().mockResolvedValue([]),
    } as unknown as DataSource;

    const productSave = vi.fn(async (input: Record<string, unknown>) => {
      if (typeof input.companyId === 'string') {
        seededCompanyIds.add(input.companyId);
      }
      return { id: randomUUID(), ...input };
    });
    const productsRepo = makeFakeRepo({
      count: vi.fn(async ({ where }: { where: { companyId: string } }) =>
        seededCompanyIds.has(where.companyId) ? 1 : 0,
      ),
      save: productSave,
    });

    const service = new SeedsService(
      companiesService,
      usersService,
      configService,
      dataSource,
      makeFakeRepo() as never,
      makeFakeRepo() as never,
      productsRepo as never,
      makeFakeRepo() as never,
      makeFakeRepo() as never,
      makeFakeRepo() as never,
    );

    await service.seed();
    await service.seed();

    expect(usersService.create).toHaveBeenCalledTimes(2);
    expect(usersService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'admin@productos.local',
        role: 'admin',
        companyId: 'company-northline-studio',
        passwordHash: expect.not.stringContaining('fake-admin-password'),
      }),
    );
    expect(usersService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'demo@productos.local',
        role: 'member',
        companyId: 'company-atelier-verde',
      }),
    );

    expect(productSave.mock.calls).toHaveLength(9);
  });
});

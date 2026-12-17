import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { describe, expect, it, vi } from 'vitest';
import type { CompaniesService } from '../companies/companies.service.js';
import type { Company } from '../companies/company.entity.js';
import { hashPassword } from '../common/password.util.js';
import type { User } from '../users/user.entity.js';
import type { CreateUserData, UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

const fakeTestPassword = 'fake-test-password';
const wrongTestPassword = 'wrong-test-password';

const testCompany: Company = {
  id: '00000000-0000-4000-8000-000000000010',
  name: 'Test Company',
  slug: 'test-company',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Test User',
    email: 'test@example.com',
    passwordHash: 'placeholder',
    role: 'member',
    companyId: testCompany.id,
    company: testCompany,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

function makeCompaniesService(): CompaniesService {
  return {
    create: vi.fn().mockResolvedValue(testCompany),
    ensure: vi.fn().mockResolvedValue(testCompany),
    findBySlug: vi.fn().mockResolvedValue(testCompany),
  } as unknown as CompaniesService;
}

describe('AuthService', () => {
  it('registers a company and admin user with a hashed password', async () => {
    const companiesService = makeCompaniesService();
    const usersService = {
      findByEmail: vi.fn().mockResolvedValue(null),
      findById: vi.fn(),
      create: vi
        .fn()
        .mockImplementation(async (data: CreateUserData) =>
          makeUser({ ...data, passwordHash: data.passwordHash }),
        ),
    } as unknown as UsersService;
    const jwtService = {
      signAsync: vi.fn().mockResolvedValue('signed-token'),
    } as unknown as JwtService;
    const service = new AuthService(usersService, companiesService, jwtService);

    const result = await service.register({
      name: 'Test User',
      companyName: 'Test Company',
      email: 'test@example.com',
      password: fakeTestPassword,
    });

    expect(companiesService.create).toHaveBeenCalledWith('Test Company');
    expect(result.accessToken).toBe('signed-token');
    expect(result.user.email).toBe('test@example.com');
    expect(result.user.company).toMatchObject({ id: testCompany.id, name: testCompany.name });
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(usersService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Test User',
        email: 'test@example.com',
        role: 'admin',
        companyId: testCompany.id,
        passwordHash: expect.not.stringContaining(fakeTestPassword),
      }),
    );
  });

  it('rejects duplicate registration', async () => {
    const companiesService = makeCompaniesService();
    const usersService = {
      findByEmail: vi.fn().mockResolvedValue(makeUser()),
      findById: vi.fn(),
      create: vi.fn(),
    } as unknown as UsersService;
    const jwtService = { signAsync: vi.fn() } as unknown as JwtService;
    const service = new AuthService(usersService, companiesService, jwtService);

    await expect(
      service.register({
        name: 'Duplicate',
        companyName: 'Test Company',
        email: 'test@example.com',
        password: fakeTestPassword,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(companiesService.create).not.toHaveBeenCalled();
  });

  it('logs in with valid credentials and rejects invalid passwords', async () => {
    const companiesService = makeCompaniesService();
    const passwordHash = await hashPassword(fakeTestPassword);
    const user = makeUser({ passwordHash });
    const usersService = {
      findByEmail: vi.fn().mockResolvedValue(user),
      findById: vi.fn(),
      create: vi.fn(),
    } as unknown as UsersService;
    const jwtService = {
      signAsync: vi.fn().mockResolvedValue('signed-token'),
    } as unknown as JwtService;
    const service = new AuthService(usersService, companiesService, jwtService);

    await expect(
      service.login({ email: 'test@example.com', password: fakeTestPassword }),
    ).resolves.toMatchObject({ accessToken: 'signed-token' });

    expect(jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({ sub: user.id, companyId: user.companyId }),
    );

    await expect(
      service.login({ email: 'test@example.com', password: wrongTestPassword }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns the profile with company for an existing user', async () => {
    const companiesService = makeCompaniesService();
    const user = makeUser();
    const usersService = {
      findByEmail: vi.fn(),
      findById: vi.fn().mockResolvedValue(user),
      create: vi.fn(),
    } as unknown as UsersService;
    const jwtService = {} as JwtService;
    const service = new AuthService(usersService, companiesService, jwtService);

    const profile = await service.getProfile(user.id);

    expect(profile).toMatchObject({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: { id: testCompany.id, name: testCompany.name, slug: testCompany.slug },
    });
  });
});

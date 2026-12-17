import 'reflect-metadata';
import type { AuthResult } from './auth.service.js';
import type { UserProfileDto } from '../users/dto/user-profile.dto.js';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService as AuthServiceToken } from './auth.service.js';
import type { AuthenticatedUser } from './auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const fakeTestPassword = 'fake-test-password';

const sampleResult = {
  accessToken: 'access-token',
  user: {
    id: 'user-id',
    name: 'Test User',
    email: 'test@example.com',
    role: 'admin',
    company: {
      id: 'company-id',
      name: 'Test Company',
      slug: 'test-company',
    },
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  } as UserProfileDto,
} satisfies AuthResult;

describe('AuthController (unit)', () => {
  let controller: AuthController;
  let authService: {
    register: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
    getProfile: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      register: vi.fn(),
      login: vi.fn(),
      getProfile: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthServiceToken, useValue: authService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = moduleRef.get(AuthController);
  });

  it('delegates registration to AuthService', async () => {
    const dto: RegisterDto = {
      name: 'Test User',
      companyName: 'Test Company',
      email: 'test@example.com',
      password: fakeTestPassword,
    };
    authService.register.mockResolvedValue(sampleResult);

    const result = await controller.register(dto);

    expect(authService.register).toHaveBeenCalledWith(dto);
    expect(result).toBe(sampleResult);
  });

  it('delegates login to AuthService', async () => {
    const dto: LoginDto = {
      email: 'test@example.com',
      password: fakeTestPassword,
    };
    authService.login.mockResolvedValue(sampleResult);

    const result = await controller.login(dto);

    expect(authService.login).toHaveBeenCalledWith(dto);
    expect(result).toBe(sampleResult);
  });

  it('delegates profile lookup using the authenticated user id', async () => {
    const user: AuthenticatedUser = {
      userId: 'user-id',
      email: 'test@example.com',
      companyId: 'company-id',
      company: { id: 'company-id', name: 'Test Company', slug: 'test-company' },
    };
    authService.getProfile.mockResolvedValue(sampleResult.user);

    const result = await controller.profile(user);

    expect(authService.getProfile).toHaveBeenCalledWith('user-id');
    expect(result).toBe(sampleResult.user);
  });
});

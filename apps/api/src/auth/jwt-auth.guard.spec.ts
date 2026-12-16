import 'reflect-metadata';
import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { AuthenticatedUser } from './auth.types.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

interface TestRequest {
  headers: { authorization?: string };
  user?: AuthenticatedUser;
}

function createContext(authorization?: string): {
  context: ExecutionContext;
  request: TestRequest;
} {
  const request: TestRequest = { headers: {} };
  if (authorization !== undefined) {
    request.headers.authorization = authorization;
  }

  const context = {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;

  return { context, request };
}

function makeUser(): User {
  return {
    id: 'user-id',
    name: 'Test User',
    email: 'test@example.com',
    passwordHash: 'hash',
    role: 'admin',
    companyId: 'company-id',
    company: {
      id: 'company-id',
      name: 'Test Company',
      slug: 'test-company',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    },
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };
}

describe('JwtAuthGuard (unit)', () => {
  let guard: JwtAuthGuard;
  let jwtService: { verifyAsync: ReturnType<typeof vi.fn> };
  let usersService: { findById: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    jwtService = { verifyAsync: vi.fn() };
    usersService = { findById: vi.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    guard = moduleRef.get(JwtAuthGuard);
  });

  it('rejects missing or malformed authorization headers', async () => {
    await expect(guard.canActivate(createContext().context)).rejects.toThrow(UnauthorizedException);
    await expect(guard.canActivate(createContext('Basic token').context)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(guard.canActivate(createContext('Bearer   ').context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('rejects invalid or expired tokens', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('expired'));
    const { context } = createContext('Bearer bad-token');

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects tokens whose account no longer exists', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 'missing-user',
      email: 'missing@example.com',
      companyId: 'company-id',
    });
    usersService.findById.mockResolvedValue(null);
    const { context } = createContext('Bearer valid-token');

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('attaches the authenticated user and company to the request', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 'user-id',
      email: 'test@example.com',
      companyId: 'company-id',
    });
    usersService.findById.mockResolvedValue(makeUser());
    const { context, request } = createContext('Bearer valid-token');

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-token');
    expect(usersService.findById).toHaveBeenCalledWith('user-id');
    expect(request.user).toEqual({
      userId: 'user-id',
      email: 'test@example.com',
      companyId: 'company-id',
      company: {
        id: 'company-id',
        name: 'Test Company',
        slug: 'test-company',
      },
    });
  });
});

import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { DashboardController } from './dashboard.controller.js';
import type { DashboardResponseDto } from './dashboard-response.dto.js';
import { DashboardService } from './dashboard.service.js';

const dashboardResponse = {
  company: { id: 'company-id', name: 'Test Company', slug: 'test-company' },
  stats: {
    totalProducts: 1,
    totalComponents: 1,
    totalSuppliers: 1,
    totalMaterials: 1,
    productsWithPublishedPassports: 1,
  },
  recentlyUpdatedProducts: [],
  recentLifecycleActivity: [],
  generatedAt: new Date('2026-01-01T00:00:00.000Z'),
} satisfies DashboardResponseDto;

describe('DashboardController (unit)', () => {
  let controller: DashboardController;
  let dashboardService: { getDashboard: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dashboardService = {
      getDashboard: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [{ provide: DashboardService, useValue: dashboardService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = moduleRef.get(DashboardController);
  });

  it('passes only the authenticated company to the dashboard service', async () => {
    const user: AuthenticatedUser = {
      userId: 'user-id',
      email: 'test@example.com',
      companyId: 'company-id',
      company: { id: 'company-id', name: 'Test Company', slug: 'test-company' },
    };
    dashboardService.getDashboard.mockResolvedValue(dashboardResponse);

    const result = await controller.getDashboard(user);

    expect(dashboardService.getDashboard).toHaveBeenCalledWith(user.company);
    expect(result).toBe(dashboardResponse);
  });
});

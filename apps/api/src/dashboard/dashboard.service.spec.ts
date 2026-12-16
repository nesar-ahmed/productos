import { describe, expect, it, vi } from 'vitest';
import { DashboardService } from './dashboard.service.js';

describe('DashboardService', () => {
  it('returns company-scoped counts, recent products and lifecycle activity', async () => {
    const company = { id: 'company-1', name: 'Northline Studio', slug: 'northline-studio' };
    const updatedAt = new Date('2026-12-16T10:00:00.000Z');
    const occurredAt = new Date('2026-12-16T11:00:00.000Z');

    const productsRepository = {
      count: vi.fn().mockResolvedValue(6),
      find: vi.fn().mockResolvedValue([
        {
          id: 'product-1',
          companyId: company.id,
          name: 'Aurora Modular Lamp',
          sku: 'NL-LAMP-001',
          category: 'Lighting',
          status: 'active',
          updatedAt,
        },
      ]),
    };
    const componentsRepository = { count: vi.fn().mockResolvedValue(20) };
    const suppliersRepository = { count: vi.fn().mockResolvedValue(3) };
    const materialsRepository = { count: vi.fn().mockResolvedValue(4) };
    const passportsRepository = {
      createQueryBuilder: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        getRawOne: vi.fn().mockResolvedValue({ count: '3' }),
      }),
    };
    const lifecycleEventsRepository = {
      find: vi.fn().mockResolvedValue([
        {
          id: 'event-1',
          companyId: company.id,
          eventType: 'product.updated',
          entityType: 'product',
          entityId: 'product-1',
          description: 'Product details updated',
          occurredAt,
        },
      ]),
    };

    const service = new DashboardService(
      productsRepository as never,
      componentsRepository as never,
      suppliersRepository as never,
      materialsRepository as never,
      passportsRepository as never,
      lifecycleEventsRepository as never,
    );

    const result = await service.getDashboard(company);

    expect(productsRepository.count).toHaveBeenCalledWith({ where: { companyId: company.id } });
    expect(componentsRepository.count).toHaveBeenCalledWith({
      where: { companyId: company.id },
    });
    expect(suppliersRepository.count).toHaveBeenCalledWith({ where: { companyId: company.id } });
    expect(materialsRepository.count).toHaveBeenCalledWith({ where: { companyId: company.id } });
    expect(result.company).toMatchObject(company);
    expect(result.stats).toEqual({
      totalProducts: 6,
      totalComponents: 20,
      totalSuppliers: 3,
      totalMaterials: 4,
      productsWithPublishedPassports: 3,
    });
    expect(result.recentlyUpdatedProducts).toHaveLength(1);
    expect(result.recentlyUpdatedProducts[0]).toMatchObject({
      id: 'product-1',
      name: 'Aurora Modular Lamp',
      status: 'active',
    });
    expect(result.recentLifecycleActivity).toHaveLength(1);
    expect(result.recentLifecycleActivity[0]).toMatchObject({
      id: 'event-1',
      eventType: 'product.updated',
      description: 'Product details updated',
    });
  });
});

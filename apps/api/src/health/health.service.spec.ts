import { describe, expect, it } from 'vitest';
import { HealthService } from './health.service.js';
import { HealthController } from './health.controller.js';

describe('Health', () => {
  it('returns healthy status from the service', () => {
    const result = new HealthService().check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('productos-api');
    expect(typeof result.timestamp).toBe('string');
    expect(result.uptime).toBeGreaterThanOrEqual(0);
  });

  it('returns healthy status from the controller', () => {
    const controller = new HealthController(new HealthService());
    const result = controller.check();

    expect(result).toMatchObject({
      status: 'ok',
      service: 'productos-api',
    });
  });
});

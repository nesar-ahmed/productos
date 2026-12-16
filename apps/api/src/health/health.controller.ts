import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthService, type HealthResponse } from './health.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check API health status' })
  @ApiOkResponse({
    description: 'API is running and able to serve requests',
    schema: {
      example: {
        status: 'ok',
        service: 'productos-api',
        environment: 'development',
        timestamp: '2026-01-01T00:00:00.000Z',
        uptime: 12.34,
      },
    },
  })
  check(): HealthResponse {
    return this.healthService.check();
  }
}

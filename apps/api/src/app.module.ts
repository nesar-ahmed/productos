import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { CompaniesModule } from './companies/companies.module.js';
import { apiEnvFilePath } from './config/env-paths.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { SeedsModule } from './seeds/seeds.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: apiEnvFilePath,
    }),
    DatabaseModule,
    HealthModule,
    UsersModule,
    CompaniesModule,
    AuthModule,
    DashboardModule,
    SeedsModule,
  ],
})
export class AppModule {}

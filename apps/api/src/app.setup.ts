import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configureApplication(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const corsOrigin = configService.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000';
  const swaggerPath = configService.get<string>('SWAGGER_PATH') ?? 'docs';

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('ProductOS API')
    .setDescription('Digital Product Passport and Product Lifecycle Management API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Health', 'API availability and health checks')
    .addTag('Auth', 'User registration, login and profile')
    .addTag('Dashboard', 'Company-scoped dashboard metrics and recent activity')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'ProductOS API Docs',
    useGlobalPrefix: false,
  });
}

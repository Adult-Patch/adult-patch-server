import { Logger, ValidationPipe } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';

import { HttpExceptionFilter } from './common/filters/http-exception.filter';

function parseCorsOrigins(value: string): string[] {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  const port = configService.get<number>('PORT', 3000);

  const corsOrigins = parseCorsOrigins(
    configService.get<string>(
      'CORS_ORIGINS',
      [
        'http://localhost:5173',
        'http://localhost',
        'https://localhost',
        'capacitor://localhost',
      ].join(','),
    ),
  );

  app.setGlobalPrefix('api/v1');

  app.enableCors({
    origin: corsOrigins,
    credentials: true,

    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('어른패치 API')
    .setDescription('어른패치 서비스의 REST API 문서입니다.')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDocumentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('docs', app, swaggerDocumentFactory, {
    customSiteTitle: '어른패치 API',
  });

  await app.listen(port, '0.0.0.0');

  const logger = new Logger('Bootstrap');

  logger.log(`서버 실행: http://localhost:${port}`);

  logger.log(`Swagger: http://localhost:${port}/docs`);
}

void bootstrap();

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN', '*'),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Hospital Management System API')
    .setDescription(
      `
## Hospital Management System REST API

A production-ready backend for managing hospital operations including doctors, patients, appointments, and departments.

### Authentication
This API uses JWT Bearer tokens. After login, include the token in the Authorization header:
\`Authorization: Bearer <your-access-token>\`

### Roles
- **ADMIN**: Full system access
- **DOCTOR**: View assigned appointments, manage own profile
- **PATIENT**: Book appointments, view own history, manage own profile
    `,
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication & authorization endpoints')
    .addTag('Users', 'User profile management')
    .addTag('Departments', 'Hospital department management')
    .addTag('Doctors', 'Doctor profile management')
    .addTag('Patients', 'Patient profile management')
    .addTag('Appointments', 'Appointment scheduling & management')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
    },
  });

  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);
  logger.log(`Application running on: http://localhost:${port}/api`);
  logger.log(`Swagger docs:          http://localhost:${port}/api/docs`);
}

bootstrap();

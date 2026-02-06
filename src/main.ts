import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ValidationExceptionFilter } from './common/filters/ValidationExceptionFilters';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });

  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new ValidationExceptionFilter());

  const port = process.env.PORT || 3030;

  const config = new DocumentBuilder()
    .setTitle('Web API')
    .setDescription('SSE core backend web api')
    .setVersion('1.0')
    .addTag('WebApi')
    .addBearerAuth({
      name: 'Authorization',
      type: 'http',
      bearerFormat: 'JWT',
      scheme: 'Bearer',
      in: 'header',
      description: `JWT Authorization header using the Bearer scheme. \r\n\r\n Enter 'Bearer' [space] and then your token in the text input below.`,
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  await app.listen(process.env.PORT ?? port);
  app.enableCors({
    origin: ['*', process.env.FRONTEND_URL],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  });
  console.log(`Application started on port ${port}`);
}
bootstrap();

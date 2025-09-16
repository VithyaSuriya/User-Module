import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import*as express from 'express'


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist:true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
 app.use('/icons', express.static(join(__dirname, '..', 'templates', 'icons')));
  app.useStaticAssets(join(__dirname, '..', 'uploads'));
  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
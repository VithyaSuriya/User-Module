import { Module } from '@nestjs/common';
import cloudinary from './cloudinary.config';

@Module({
  providers: [
    {
      provide: 'CLOUDINARY',
      useValue: cloudinary,
    },
  ],
  exports: ['CLOUDINARY'],
})
export class ConfigModule {}

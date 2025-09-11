import { Module } from '@nestjs/common';
import {ConfigModule,ConfigService} from '@nestjs/config'
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './user/user.module';



@Module({
  imports: [ConfigModule.forRoot({
    isGlobal:true,
  }),
    MongooseModule.forRootAsync({
      imports:[ConfigModule],
      inject:[ConfigService],
      useFactory:(configService:ConfigService)=>({
        uri:configService.get<string>('MONGODB_URL')
      }),
    }),
    UserModule,
    ConfigModule,
 ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

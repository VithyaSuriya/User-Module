import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User,UserSchema } from './user.schema';
import { AuthMiddleware } from './auth/auth.middleware';
import { MailService } from 'mail.service';
@Module({
    imports:[MongooseModule.forFeature([{name:User.name,schema:UserSchema}])],
    controllers:[UserController],
    providers:[UserService,MailService],
    exports:[MailService]
})
export class UserModule implements NestModule{
    configure(consumer: MiddlewareConsumer) {
        consumer
        .apply(AuthMiddleware)
        .exclude(
            {path:'user/login',method:RequestMethod.POST},
            {path:'user',method:RequestMethod.POST},
            {path:'user/uploads',method:RequestMethod.POST},
            {path:'user/export',method:RequestMethod.GET}

        )
        .forRoutes(UserController)
    }
}

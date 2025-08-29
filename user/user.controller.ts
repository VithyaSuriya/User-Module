import { Controller,Get,Post,Put,Delete,Body,Param,Query } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
    constructor(private readonly userService:UserService){}

    @Post()
    create(@Body('name')name:string,@Body('email')email:string,@Body('password')password:string){

        return this.userService.create(name,email,password)
    }

    @Get()
    findAll(){
        return this.userService.findAll()
    }

    @Put(':id')
    update(@Param('id')id:string,@Body('name')name:string,@Body('email')email:string,@Body('password')password:string){
        return this.userService.update(id,name,email,password)
    }

    @Delete(':id')
    delete(@Param('id')id:string){
        return this.userService.delete(id)
    }
}

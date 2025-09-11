import { SchemaFactory,Schema,Prop } from "@nestjs/mongoose";
import {Document}from "mongoose"

@Schema()
export class User extends Document{
    @Prop({required:true,unique:true})
    name:string

    @Prop({required:true,unique:true})
    email:string

    @Prop({required:true})
    password:string

    @Prop()
    imageUrl:string
}

export const UserSchema = SchemaFactory.createForClass(User)
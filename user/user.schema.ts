import { SchemaFactory, Schema, Prop } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class User extends Document {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: false, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  imageUrl: string;

  @Prop({ required: false })
  resetToken?: string;

  @Prop({ required: false })
  resetTokenExpiry?: Date;
  
}

export const UserSchema = SchemaFactory.createForClass(User);

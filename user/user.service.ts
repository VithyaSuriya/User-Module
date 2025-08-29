import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(name: string, email: string, password: string) {
    try {
      const conflictUser = await this.userModel.findOne({
        $or: [{ email }, { name }],
      })

      if (conflictUser) {
        let message = ''
        if (conflictUser.email === email) {
         console.log("inside if")
          message = 'Email already exists'
        } else if (conflictUser.name === name) {
          message = 'Username already exists'

        }
        throw new HttpException({
          status:HttpStatus.BAD_REQUEST,
          message,
          data:null,
        },
        HttpStatus.BAD_REQUEST,
      )
       
      }

  
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new this.userModel({
        name,
        email,
        password: hashedPassword,
      })
      await newUser.save()

      return {
        status: HttpStatus.CREATED,
        message: 'User created successfully',
        data: newUser,
      }
    } catch (error) {
      if (error instanceof HttpException)throw error
      throw new HttpException({
        status:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"Error creating User",
        data:null,
      },HttpStatus.INTERNAL_SERVER_ERROR)
    /*  return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: `Error creating user+ ${error}`
        ,
        data: null,
      };*/
    }
  }


  async findAll() {
    try {
      const users = await this.userModel.find();

      if (!users || users.length === 0) {
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'No users found',
          data: null,
        }
      }

      return {
        status: HttpStatus.OK,
        message: 'Users fetched successfully',
        data: users,
      }
    } catch (error) {
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error fetching users',
        data: null,
      }
    }
  }


  async update(id: string, name?: string, email?: string, password?: string) {
    try {
      const existingUser = await this.userModel.findById(id);
      if (!existingUser) {
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'User not found',
          data: null,
        };
      }

      if (email || name) {
        const conflictUser = await this.userModel.findOne({
          _id: { $ne: id }, 
          $or: [
            { email },
            { name } 
          ].filter(Boolean),
        })

        if (conflictUser) {
          let message = ''
          if (conflictUser.email === email) {
            message = 'Email already exists'
          } else if (conflictUser.name === name) {
            message = 'Username already exists'
          }

          return {
            status: HttpStatus.BAD_REQUEST,
            message,
            data: null,
          }
        }
      }


      let hashedPassword = existingUser.password
      if (password) {
        hashedPassword = await bcrypt.hash(password, 10)
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        id,
        {
          ...(name && { name }),
          ...(email && { email }),
          password: hashedPassword,
        },
        { new: true },
      )

      return {
        status: HttpStatus.OK,
        message: 'User updated successfully',
        data: updatedUser,
      }
    } catch (error) {
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error updating user',
        data: null,
      }
    }
  }

  async delete(id: string) {
    try {
      const deleteUser = await this.userModel.findByIdAndDelete(id)
      if (!deleteUser) {
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'User not found',
          data: null,
        }
      }

      return {
        status: HttpStatus.OK,
        message: 'User deleted successfully',
        data: deleteUser,
      }
    } catch (error) {
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error deleting user',
        data: null,
      }
    }
  }
}
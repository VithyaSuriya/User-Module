import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create.user.dto';
import { UpdateUserDto } from './dto/update.user.dto';
import * as jwt from 'jsonwebtoken';
import { PaginationDTO } from './dto/pagination.dto';
import { storage } from 'src/config/cloudinary.storage';
import { MailService } from 'mail.service';
import { v4 as uuid } from 'uuid';
@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly mailService: MailService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const { email, name } = createUserDto;
      const conflictUser = await this.userModel.findOne({
        $or: [{ email }, { name }],
      });
      console.log('conflictUser', conflictUser);

      if (conflictUser) {
        let message = '';
        if (conflictUser.email === email) {
          console.log('inside if');
          message = 'Email already exists';
        } else if (conflictUser.name === name) {
          message = 'Username already exists';
        }
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message,
          data: null,
        };
      }

      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

      const newUser = new this.userModel({
        ...createUserDto,
        password: hashedPassword,
      });
      await newUser.save();

      return {
        statusCode: HttpStatus.CREATED,
        message: 'User created successfully',
        data: newUser,
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: `Error creating user: ${error.message}`,
        data: null,
      };
    }
  }
  async uploadProfileImage(userId: string, file: Express.Multer.File) {
    try {
      if (!file) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'No file provided',
          data: null,
        };
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        { imageUrl: file.path },
        { new: true },
      );

      if (!updatedUser) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
          data: null,
        };
      }

      return {
        statusCode: HttpStatus.OK,
        message: 'Profile image uploaded successfully',
        data: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          imageUrl: updatedUser.imageUrl,
        },
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: `Error uploading profile image: ${error.message}`,
        data: null,
      };
    }
  }

  async getUserById(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) return null;

    return {
      statusCode: HttpStatus.OK,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl
          ? `http://localhost:3000/uploads/${user.imageUrl}`
          : null,
      },
    };
  }

  async getAllUsers(paginationDTO: PaginationDTO) {
    const { page = 1, limit = 10 } = paginationDTO;
    const skip = (page - 1) * limit;

    const users = await this.userModel.find().skip(skip).limit(limit);
    const total = await this.userModel.countDocuments();

    return {
      statusCode: HttpStatus.OK,
      message: 'Users fetched successfully',
      data: {
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        users: users.map((user) => ({
          id: user._id,
          name: user.name,
          email: user.email,
          imageUrl: user.imageUrl
            ? `http://localhost:3000/uploads/${user.imageUrl}`
            : null,
        })),
      },
    };
  }

  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'User not found',
        data: null,
      };
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        data: null,
      };
    }
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET_KEY || 'default secret',
      { expiresIn: '1d' },
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Login Successfully',
      token,
    };
  }

  async forgotPassword(email: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'User not found',
        data: null,
      };
    }

    const resetToken = uuid();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 15);

    user.resetToken = resetToken;
    user.resetTokenExpiry = expiry;
    await user.save();
    const resetLink = `http://localhost:3000/user/reset-password?token=${resetToken}`;

    await this.mailService.sendMail(
      user.email,
      'Password Reset Request',
      `<p>Click here to reset your password: <a href="${resetLink}">${resetLink}</a></p>`,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Password reset email sent succesfully',
      data: null,
    };
  }

  async resetPassword(newPassword: string, resetToken: string) {
    const user = await this.userModel.findOne({
      resetToken: resetToken,
      resetTokenExpiry: { $gte: new Date() },
    });
    if (!user) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invaild or expired',
        data: null,
      };
    }
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();
    return {
      statusCode: HttpStatus.OK,
      message: 'Password reset successfully',
    };
  }

  async findAll(paginationDTO: PaginationDTO) {
    try {
      const { page = 1, limit = 10 } = paginationDTO;
      const skip = (page - 1) * limit;

      const users = await this.userModel.find().skip(skip).limit(limit);
      const total = await this.userModel.countDocuments();

      if (!users || users.length === 0) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'No users found',
          data: null,
        };
      }

      return {
        statusCode: HttpStatus.OK,
        message: 'Users fetched successfully',
        data: {
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          },
          users: users.map((user) => ({
            id: user._id,
            name: user.name,
            email: user.email,
            imageUrl: user.imageUrl || null,
          })),
        },
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error fetching users',
        data: null,
      };
    }
  }
  async changePassword(userId, oldPassword: string, newPassword: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
        data: null,
      };
    }
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        data: null,
      };
    }
    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = newHashedPassword;
    await user.save();

    return {
      statusCode: HttpStatus.OK,
      message: 'Password changed Successfully',
      data: null,
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const { email, name } = updateUserDto;
      const existingUser = await this.userModel.findById(id);
      if (!existingUser) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
          data: null,
        };
      }

      if (email || name) {
        const conflictUser = await this.userModel.findOne({
          _id: { $ne: id },
          $or: [{ email }, { name }].filter(Boolean),
        });

        if (conflictUser) {
          let message = '';
          if (conflictUser.email === email) {
            message = 'Email already exists';
          } else if (conflictUser.name === name) {
            message = 'Username already exists';
          }

          return {
            statusCode: HttpStatus.BAD_REQUEST,
            message,
            data: null,
          };
        }
      }

      let hashedPassword = existingUser.password;
      if (updateUserDto.password) {
        hashedPassword = await bcrypt.hash(updateUserDto.password, 10);
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        id,
        {
          ...updateUserDto,
          password: hashedPassword,
        },
        { new: true },
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'User updated successfully',
        data: updatedUser,
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error updating user',
        data: null,
      };
    }
  }

  async delete(id: string) {
    try {
      const deleteUser = await this.userModel.findByIdAndDelete(id);
      if (!deleteUser) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
          data: null,
        };
      }

      return {
        statusCode: HttpStatus.OK,
        message: 'User deleted successfully',
        data: deleteUser,
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error deleting user',
        data: null,
      };
    }
  }
}

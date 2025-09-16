import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UploadedFile,
  Res,
  UseInterceptors,
  BadRequestException,
  HttpStatus,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create.user.dto';
import { UpdateUserDto } from './dto/update.user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { PaginationDTO } from './dto/pagination.dto';
import { AuthGuard } from './auth/auth.guard';
import { storage } from 'src/config/cloudinary.storage';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as xlsx from 'xlsx';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto, @Res() res: Response) {
    const result = await this.userService.create(createUserDto);
    return res.status(result.statusCode).json(result);
  }

  @UseGuards(AuthGuard)
  @Post('uploads')
  @UseInterceptors(FileInterceptor('file', { storage }))
  async uploadProfile(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (!file) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'File is required',
      });
    }
    console.log('file recived', file);

    const userId = req['user']?.id;
    console.log('user id from token', userId);
    const result = await this.userService.uploadProfileImage(userId, file);
    return res.status(result.statusCode).json(result);
  }

  @Get('export')
  async exportExcel(@Res() res: Response) {
    const buffer = await this.userService.exportExcel();
    res.send(buffer);
  }
  @Get(':id')
  async getUser(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @Get()
  async getAllUsers(@Query() paginationDTO: PaginationDTO) {
    return this.userService.getAllUsers(paginationDTO);
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res() res: Response,
  ) {
    const result = await this.userService.login(body.email, body.password);
    return res.status(result.statusCode).json(result);
  }

  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
    @Res() res,
  ) {
    const result = await this.userService.forgotPassword(
      forgotPasswordDto.email,
    );
    return res.status(result.statusCode).json(result);
  }

  @Get('all/withstatus')
  async findAll(@Query() paginationDTO: PaginationDTO, @Res() res: Response) {
    const result = await this.userService.findAll(paginationDTO);
    return res.status(result.statusCode).json(result);
  }

  @UseGuards(AuthGuard)
  @Put('change-password')
  async changePassword(
    @Body() changedPasswordDto: ChangePasswordDto,
    @Req() req,
    @Res() res,
  ) {
    const result = await this.userService.changePassword(
      req.user.id,
      changedPasswordDto.oldPassword,
      changedPasswordDto.newPassword,
    );
    return res.status(result.statusCode).json(result);
  }
  @Put('reset-password')
  async resetPassword(
    @Query('token') token: string,
    @Body() resetPasswordDto: ResetPasswordDto,
    @Res() res,
  ) {
    const result = await this.userService.resetPassword(
      resetPasswordDto.newPassword,
      token,
    );
    return res.status(result.statusCode).json(result);
  }
  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.userService.delete(id);
  }
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    if (!file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = await this.userService.importExcel(file);
    return res.status(result.statusCode).json(result);
  }

  
}

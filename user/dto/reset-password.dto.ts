import { IsString, Matches, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @MinLength(6, { message: 'Password must be atleast 6 characters' })
  @Matches(/^[a-zA-Z0-9]*$/, {
    message: 'Pasword must contain only letters and numbers',
  })
  newPassword: string;
}

import { IsEmail, IsString, Matches, MinLength } from 'class-validator'

export class CreateUserDto {
    @IsString()
    name: string

    @IsEmail({}, { message: 'Please enter the valid email id' })
    email: string

    @MinLength(6, { message: "Password must be atleast 6 characters" })

    @Matches(/^[a-zA-Z0-9]*$/, {
        message: "Pasword must contain only letters and numbers"
    })
    password: string
}
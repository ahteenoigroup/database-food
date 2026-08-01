import { IsString, Matches, MinLength } from 'class-validator';

export class UserLoginDto {
  @IsString()
  @Matches(/^\+?[0-9]{9,15}$/, {
    message: 'phone must contain 9-15 digits and may start with +',
  })
  phone: string;
}

export class AdminLoginDto {
  @IsString()
  @MinLength(1)
  admin_key: string;
}

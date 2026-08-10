import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class UserLoginDto {
  @IsString()
  @Matches(/^\+?[0-9]{9,15}$/, {
    message: 'phone must contain 9-15 digits and may start with +',
  })
  phone: string;
  @IsString() @MinLength(8) @MaxLength(128) password: string;
}

export class AdminLoginDto {
  @IsString()
  @MinLength(1)
  admin_key: string;
}

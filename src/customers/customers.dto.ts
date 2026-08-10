import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
} from 'class-validator';
export class CreateCustomerDto {
  @IsOptional() @IsString() customer_id?: string;
  @IsString() @MaxLength(150) full_name: string;
  @IsString() @MaxLength(20) phone: string;
  @IsOptional() @IsEmail() @MaxLength(254) email?: string;
  @IsString() @MinLength(8) @MaxLength(128) password: string;
}
export class UpdateCustomerDto {
  @IsOptional() @IsString() @MaxLength(150) full_name?: string;
  @IsOptional() @IsString() @MaxLength(20) phone?: string;
  @IsOptional() @IsEmail() @MaxLength(254) email?: string;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class SetCustomerPasswordDto {
  @IsString() @MinLength(8) @MaxLength(128) password: string;
}
export class CreateAddressDto {
  @IsString() @MaxLength(16) address_id: string;
  @IsString() @MaxLength(16) customer_id: string;
  @IsOptional() @IsString() label?: string;
  @IsString() recipient_name: string;
  @IsString() phone: string;
  @IsString() address_line: string;
  @IsOptional() @IsString() subdistrict?: string;
  @IsOptional() @IsString() district?: string;
  @IsString() province: string;
  @IsOptional() @IsString() postal_code?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @IsBoolean() is_default?: boolean;
}
export class UpdateAddressDto {
  @IsOptional() @IsString() label?: string;
  @IsOptional() @IsString() recipient_name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() address_line?: string;
  @IsOptional() @IsString() subdistrict?: string;
  @IsOptional() @IsString() district?: string;
  @IsOptional() @IsString() province?: string;
  @IsOptional() @IsString() postal_code?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @IsBoolean() is_default?: boolean;
}

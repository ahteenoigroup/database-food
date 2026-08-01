import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
export class CreateCustomerDto {
  @IsString() customer_id: string;
  @IsString() full_name: string;
  @IsString() phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() password_hash?: string;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class UpdateCustomerDto {
  @IsOptional() @IsString() full_name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() password_hash?: string;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class CreateAddressDto {
  @IsString() address_id: string;
  @IsString() customer_id: string;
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

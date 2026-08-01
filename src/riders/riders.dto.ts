import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
} from 'class-validator';
export class CreateRiderDto {
  @IsString() @MaxLength(16) rider_id: string;
  @IsString() full_name: string;
  @IsString() phone: string;
  @IsOptional() @IsString() vehicle_type?: string;
  @IsOptional() @IsString() license_plate?: string;
  @IsOptional() @IsIn(['available', 'assigned', 'offline']) status?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) current_latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) current_longitude?: number;
}
export class UpdateRiderDto {
  @IsOptional() @IsString() full_name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() vehicle_type?: string;
  @IsOptional() @IsString() license_plate?: string;
  @IsOptional() @IsIn(['available', 'assigned', 'offline']) status?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) current_latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) current_longitude?: number;
}

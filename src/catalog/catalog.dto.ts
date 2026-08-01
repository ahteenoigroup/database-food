import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString() @MaxLength(16) category_id: string;
  @IsString() name_th: string;
  @IsString() slug: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class UpdateCategoryDto {
  @IsOptional() @IsString() name_th?: string;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class CreateRestaurantDto {
  @IsString() @MaxLength(16) restaurant_id: string;
  @IsString() @MaxLength(16) category_id: string;
  @IsString() name: string;
  @IsOptional() @IsNumber() @Min(0) @Max(5) rating?: number;
  @IsOptional() @IsString() image_url?: string;
  @IsOptional() @IsBoolean() is_popular?: boolean;
  @IsOptional() @IsNumber() @Min(0) delivery_min_minutes?: number;
  @IsOptional() @IsNumber() @Min(0) delivery_max_minutes?: number;
  @IsOptional() @IsNumber() @Min(0) distance_km?: number;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class UpdateRestaurantDto {
  @IsOptional() @IsString() @MaxLength(16) category_id?: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsNumber() @Min(0) @Max(5) rating?: number;
  @IsOptional() @IsString() image_url?: string;
  @IsOptional() @IsBoolean() is_popular?: boolean;
  @IsOptional() @IsNumber() @Min(0) delivery_min_minutes?: number;
  @IsOptional() @IsNumber() @Min(0) delivery_max_minutes?: number;
  @IsOptional() @IsNumber() @Min(0) distance_km?: number;
  @IsOptional() @IsBoolean() is_active?: boolean;
}
export class CreateMenuItemDto {
  @IsString() @MaxLength(16) menu_item_id: string;
  @IsString() @MaxLength(16) restaurant_id: string;
  @IsString() name: string;
  @IsString() category: string;
  @IsNumber() @Min(0) base_price: number;
  @IsOptional() @IsNumber() @Min(0) @Max(5) rating?: number;
  @IsOptional() @IsString() image_url?: string;
  @IsOptional() @IsBoolean() is_popular?: boolean;
  @IsOptional() @IsBoolean() is_available?: boolean;
}
export class UpdateMenuItemDto {
  @IsOptional() @IsString() @MaxLength(16) restaurant_id?: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsNumber() @Min(0) base_price?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(5) rating?: number;
  @IsOptional() @IsString() image_url?: string;
  @IsOptional() @IsBoolean() is_popular?: boolean;
  @IsOptional() @IsBoolean() is_available?: boolean;
}

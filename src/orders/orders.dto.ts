import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
class OrderItemDto {
  @IsString() @MaxLength(16) menu_item_id: string;
  @IsInt() @Min(1) quantity: number;
  @IsOptional() @IsString() special_note?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) option_ids?: string[];
}
export class CreateOrderDto {
  @IsString() @MaxLength(16) customer_id: string;
  @IsString() @MaxLength(16) restaurant_id: string;
  @IsString() @MaxLength(16) address_id: string;
  @IsOptional() @IsString() @MaxLength(16) rider_id?: string;
  @IsOptional() @IsNumber() @Min(0) delivery_fee?: number;
  @IsOptional() @IsNumber() @Min(0) discount?: number;
  @IsIn(['QR PromptPay', 'เงินสดปลายทาง']) payment_method: string;
  @IsOptional() @IsString() note?: string;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
export class UpdateOrderStatusDto {
  @IsIn(['received', 'preparing', 'delivering', 'delivered', 'cancelled'])
  status: string;
  @IsIn(['customer', 'restaurant', 'rider', 'admin', 'system'])
  changed_by_type: string;
  @IsOptional() @IsString() changed_by_id?: string;
  @IsOptional() @IsString() note?: string;
}
export class UpdatePaymentDto {
  @IsIn(['pending', 'paid', 'failed', 'refunded']) status: string;
  @IsOptional() @IsString() transaction_ref?: string;
}

export class UpdateOrderRiderDto {
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(16)
  rider_id?: string | null;
}

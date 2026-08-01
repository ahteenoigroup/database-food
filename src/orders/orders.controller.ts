import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  CreateOrderDto,
  UpdateOrderRiderDto,
  UpdateOrderStatusDto,
  UpdatePaymentDto,
} from './orders.dto';
import { OrdersService } from './orders.service';
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}
  @Get() list(
    @Query('customer_id') customer?: string,
    @Query('restaurant_id') restaurant?: string,
    @Query('status') status?: string,
  ) {
    return this.service.list(customer, restaurant, status);
  }
  @Get(':id') find(@Param('id') id: string) {
    return this.service.find(id);
  }
  @Post() create(@Body() dto: CreateOrderDto) {
    return this.service.create(dto);
  }
  @Patch(':id/status') status(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
  @Patch(':id/payment') payment(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    return this.service.updatePayment(id, dto);
  }

  @Patch(':id/rider') rider(
    @Param('id') id: string,
    @Body() dto: UpdateOrderRiderDto,
  ) {
    return this.service.updateRider(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}

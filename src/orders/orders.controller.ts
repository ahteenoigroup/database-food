import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import {
  CreateOrderDto,
  UpdateOrderRiderDto,
  UpdateOrderStatusDto,
  UpdatePaymentDto,
} from './orders.dto';
import { OrdersService } from './orders.service';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { Roles } from '../auth/auth.decorators';
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}
  @Get() list(
    @Req() req: AuthenticatedRequest,
    @Query('customer_id') customer?: string,
    @Query('restaurant_id') restaurant?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const customerId = req.user.role === 'admin' ? customer : req.user.sub;
    return this.service.list(
      customerId,
      restaurant,
      status,
      Number(limit ?? 50),
      Number(offset ?? 0),
    );
  }
  @Get(':id') async find(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const order = (await this.service.find(id)) as unknown as {
      customer_id: string;
    };
    if (req.user.role !== 'admin' && order.customer_id !== req.user.sub)
      throw new ForbiddenException();
    return order;
  }
  @Post() create(
    @Body() dto: CreateOrderDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create({
      ...dto,
      customer_id: req.user.role === 'admin' ? dto.customer_id : req.user.sub,
      rider_id: undefined,
    });
  }
  @Roles('admin')
  @Patch(':id/status')
  status(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.service.updateStatus(id, dto);
  }
  @Roles('admin')
  @Patch(':id/payment')
  payment(@Param('id') id: string, @Body() dto: UpdatePaymentDto) {
    return this.service.updatePayment(id, dto);
  }

  @Roles('admin')
  @Patch(':id/rider')
  rider(@Param('id') id: string, @Body() dto: UpdateOrderRiderDto) {
    return this.service.updateRider(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}

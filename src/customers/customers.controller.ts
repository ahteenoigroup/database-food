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
import { randomBytes } from 'node:crypto';
import { CrudService } from '../common/crud.service';
import { DatabaseService } from '../database/database.service';
import {
  CreateAddressDto,
  CreateCustomerDto,
  UpdateAddressDto,
  UpdateCustomerDto,
} from './customers.dto';

@Controller()
export class CustomersController {
  private readonly customers: CrudService;
  private readonly addresses: CrudService;
  constructor(db: DatabaseService) {
    this.customers = new CrudService(db, 'customers', 'customer_id');
    this.addresses = new CrudService(db, 'addresses', 'address_id');
  }
  @Get('customers') list() {
    return this.customers.list('', [], 'created_at DESC');
  }
  @Get('customers/:id') find(@Param('id') id: string) {
    return this.customers.find(id);
  }
  @Post('customers') create(@Body() dto: CreateCustomerDto) {
    const { customer_id: _ignoredCustomerId, ...customer } = dto;
    return this.customers.create({
      ...customer,
      customer_id: `CUS${randomBytes(6).toString('hex')}`,
    });
  }
  @Patch('customers/:id') update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customers.update(id, dto);
  }
  @Delete('customers/:id') remove(@Param('id') id: string) {
    return this.customers.remove(id);
  }
  @Get('addresses') listAddresses(@Query('customer_id') customer?: string) {
    return this.addresses.list(
      customer ? 'WHERE customer_id=$1' : '',
      customer ? [customer] : [],
      'created_at DESC',
    );
  }
  @Get('addresses/:id') address(@Param('id') id: string) {
    return this.addresses.find(id);
  }
  @Post('addresses') createAddress(@Body() dto: CreateAddressDto) {
    return this.addresses.create(dto);
  }
  @Patch('addresses/:id') updateAddress(
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addresses.update(id, dto);
  }
  @Delete('addresses/:id') deleteAddress(@Param('id') id: string) {
    return this.addresses.remove(id);
  }
}

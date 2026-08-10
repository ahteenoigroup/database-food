import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  ForbiddenException,
  NotFoundException,
  Req,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { Public, Roles } from '../auth/auth.decorators';
import { hashPassword } from '../auth/auth.service';
import { CrudService } from '../common/crud.service';
import { DatabaseService } from '../database/database.service';
import {
  CreateAddressDto,
  CreateCustomerDto,
  SetCustomerPasswordDto,
  UpdateAddressDto,
  UpdateCustomerDto,
} from './customers.dto';

@Controller()
export class CustomersController {
  private readonly customers: CrudService;
  private readonly addresses: CrudService;
  constructor(private readonly db: DatabaseService) {
    this.customers = new CrudService(db, 'customers', 'customer_id');
    this.addresses = new CrudService(db, 'addresses', 'address_id');
  }
  @Roles('admin')
  @Get('customers')
  list() {
    return this.customers.list('', [], 'created_at DESC', 50, 0);
  }
  @Get('customers/:id') find(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    this.assertOwnerOrAdmin(req, id);
    return this.customers.find(id);
  }
  @Public()
  @Post('customers')
  async create(@Body() dto: CreateCustomerDto) {
    const { password, ...customerInput } = dto;
    const customer = { ...customerInput };
    delete customer.customer_id;
    return this.customers.create({
      ...customer,
      customer_id: `CUS${randomBytes(6).toString('hex')}`,
      password_hash: await hashPassword(password),
    });
  }
  @Patch('customers/:id') update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
    @Req() req: AuthenticatedRequest,
  ) {
    this.assertOwnerOrAdmin(req, id);
    return this.customers.update(id, dto);
  }
  @Roles('admin')
  @Delete('customers/:id')
  async remove(@Param('id') id: string) {
    return this.db.transaction(async (client) => {
      await client.query(
        `DELETE FROM payments
         WHERE order_id IN (SELECT order_id FROM orders WHERE customer_id=$1)`,
        [id],
      );
      await client.query('DELETE FROM orders WHERE customer_id=$1', [id]);
      const result = await client.query(
        'DELETE FROM customers WHERE customer_id=$1 RETURNING customer_id',
        [id],
      );
      if (!result.rows[0]) throw new NotFoundException('customer not found');
      return { id, deleted: true, deactivated: false };
    });
  }
  @Roles('admin')
  @Patch('customers/:id/password')
  async setPassword(
    @Param('id') id: string,
    @Body() dto: SetCustomerPasswordDto,
  ) {
    await this.customers.update(id, {
      password_hash: await hashPassword(dto.password),
    });
    return { updated: true };
  }
  @Get('addresses') listAddresses(
    @Query('customer_id') customer: string | undefined,
    @Req() req: AuthenticatedRequest,
  ) {
    const customerId = req.user.role === 'admin' ? customer : req.user.sub;
    return this.addresses.list(
      customerId ? 'WHERE customer_id=$1' : '',
      customerId ? [customerId] : [],
      'created_at DESC',
      50,
      0,
    );
  }
  @Get('addresses/:id') async address(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const address = (await this.addresses.find(id)) as { customer_id: string };
    this.assertOwnerOrAdmin(req, address.customer_id);
    return address;
  }
  @Post('addresses') createAddress(
    @Body() dto: CreateAddressDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const customerId =
      req.user.role === 'admin' ? dto.customer_id : req.user.sub;
    return this.addresses.create({ ...dto, customer_id: customerId });
  }
  @Patch('addresses/:id') updateAddress(
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.mutateOwnedAddress(id, req, () =>
      this.addresses.update(id, dto),
    );
  }
  @Delete('addresses/:id') deleteAddress(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.mutateOwnedAddress(id, req, () => this.addresses.remove(id));
  }

  private assertOwnerOrAdmin(req: AuthenticatedRequest, customerId: string) {
    if (req.user.role !== 'admin' && req.user.sub !== customerId)
      throw new ForbiddenException();
  }

  private async mutateOwnedAddress<T>(
    id: string,
    req: AuthenticatedRequest,
    work: () => Promise<T>,
  ) {
    const address = (await this.addresses.find(id)) as { customer_id: string };
    this.assertOwnerOrAdmin(req, address.customer_id);
    return work();
  }
}

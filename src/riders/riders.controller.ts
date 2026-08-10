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
import { CrudService } from '../common/crud.service';
import { DatabaseService } from '../database/database.service';
import { CreateRiderDto, UpdateRiderDto } from './riders.dto';
import { Roles } from '../auth/auth.decorators';
@Roles('admin')
@Controller('riders')
export class RidersController {
  private readonly crud: CrudService;
  constructor(db: DatabaseService) {
    this.crud = new CrudService(db, 'riders', 'rider_id');
  }
  @Get() list(@Query('status') status?: string) {
    return this.crud.list(
      status ? 'WHERE status=$1' : '',
      status ? [status] : [],
      'full_name',
    );
  }
  @Get(':id') find(@Param('id') id: string) {
    return this.crud.find(id);
  }
  @Post() create(@Body() dto: CreateRiderDto) {
    return this.crud.create(dto);
  }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateRiderDto) {
    return this.crud.update(id, dto);
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.crud.deactivate(id, { status: 'offline' });
  }
}

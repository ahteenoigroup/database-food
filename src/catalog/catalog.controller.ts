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
import { CatalogService } from './catalog.service';
import { Public, Roles } from '../auth/auth.decorators';
import {
  CreateCategoryDto,
  CreateMenuItemDto,
  CreateRestaurantDto,
  UpdateCategoryDto,
  UpdateMenuItemDto,
  UpdateRestaurantDto,
} from './catalog.dto';

@Controller()
export class CatalogController {
  constructor(private readonly service: CatalogService) {}
  @Public()
  @Get('categories')
  categories() {
    return this.service.categories.list('', [], 'created_at');
  }
  @Public()
  @Get('categories/:id')
  category(@Param('id') id: string) {
    return this.service.categories.find(id);
  }
  @Roles('admin')
  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.service.categories.create(dto);
  }
  @Roles('admin')
  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.service.categories.update(id, dto);
  }
  @Roles('admin')
  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.service.categories.deactivate(id, { is_active: false });
  }

  @Public()
  @Get('restaurants')
  restaurants(
    @Query('category_id') category?: string,
    @Query('popular') popular?: string,
  ) {
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (category) {
      values.push(category);
      clauses.push(`category_id=$${values.length}`);
    }
    if (popular !== undefined) {
      values.push(popular === 'true');
      clauses.push(`is_popular=$${values.length}`);
    }
    return this.service.restaurants.list(
      clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
      values,
      'name',
    );
  }
  @Public()
  @Get('restaurants/:id')
  restaurant(@Param('id') id: string) {
    return this.service.restaurantDetail(id);
  }
  @Roles('admin')
  @Post('restaurants')
  createRestaurant(@Body() dto: CreateRestaurantDto) {
    return this.service.restaurants.create(dto);
  }
  @Roles('admin')
  @Patch('restaurants/:id')
  updateRestaurant(@Param('id') id: string, @Body() dto: UpdateRestaurantDto) {
    return this.service.restaurants.update(id, dto);
  }
  @Roles('admin')
  @Delete('restaurants/:id')
  deleteRestaurant(@Param('id') id: string) {
    return this.service.restaurants.deactivate(id, { is_active: false });
  }

  @Public()
  @Get('menu-items')
  menuItems(
    @Query('restaurant_id') restaurant?: string,
    @Query('category') category?: string,
  ) {
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (restaurant) {
      values.push(restaurant);
      clauses.push(`restaurant_id=$${values.length}`);
    }
    if (category) {
      values.push(category);
      clauses.push(`category=$${values.length}`);
    }
    return this.service.menuItems.list(
      clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
      values,
      'name',
    );
  }
  @Public()
  @Get('menu-items/:id')
  menuItem(@Param('id') id: string) {
    return this.service.menuDetail(id);
  }
  @Roles('admin')
  @Post('menu-items')
  createMenu(@Body() dto: CreateMenuItemDto) {
    return this.service.menuItems.create(dto);
  }
  @Roles('admin')
  @Patch('menu-items/:id')
  updateMenu(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.service.menuItems.update(id, dto);
  }
  @Roles('admin')
  @Delete('menu-items/:id')
  deleteMenu(@Param('id') id: string) {
    return this.service.menuItems.deactivate(id, { is_available: false });
  }
}

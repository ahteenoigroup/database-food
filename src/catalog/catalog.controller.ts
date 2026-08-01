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
  @Get('categories') categories() {
    return this.service.categories.list('', [], 'created_at');
  }
  @Get('categories/:id') category(@Param('id') id: string) {
    return this.service.categories.find(id);
  }
  @Post('categories') createCategory(@Body() dto: CreateCategoryDto) {
    return this.service.categories.create(dto);
  }
  @Patch('categories/:id') updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.service.categories.update(id, dto);
  }
  @Delete('categories/:id') deleteCategory(@Param('id') id: string) {
    return this.service.categories.remove(id);
  }

  @Get('restaurants') restaurants(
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
  @Get('restaurants/:id') restaurant(@Param('id') id: string) {
    return this.service.restaurantDetail(id);
  }
  @Post('restaurants') createRestaurant(@Body() dto: CreateRestaurantDto) {
    return this.service.restaurants.create(dto);
  }
  @Patch('restaurants/:id') updateRestaurant(
    @Param('id') id: string,
    @Body() dto: UpdateRestaurantDto,
  ) {
    return this.service.restaurants.update(id, dto);
  }
  @Delete('restaurants/:id') deleteRestaurant(@Param('id') id: string) {
    return this.service.restaurants.remove(id);
  }

  @Get('menu-items') menuItems(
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
  @Get('menu-items/:id') menuItem(@Param('id') id: string) {
    return this.service.menuDetail(id);
  }
  @Post('menu-items') createMenu(@Body() dto: CreateMenuItemDto) {
    return this.service.menuItems.create(dto);
  }
  @Patch('menu-items/:id') updateMenu(
    @Param('id') id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.service.menuItems.update(id, dto);
  }
  @Delete('menu-items/:id') deleteMenu(@Param('id') id: string) {
    return this.service.menuItems.remove(id);
  }
}

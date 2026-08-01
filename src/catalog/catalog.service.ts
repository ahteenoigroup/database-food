import { Injectable } from '@nestjs/common';
import { CrudService } from '../common/crud.service';
import { DatabaseService } from '../database/database.service';
import { requireRow } from '../common/http-error';

@Injectable()
export class CatalogService {
  readonly categories: CrudService;
  readonly restaurants: CrudService;
  readonly menuItems: CrudService;
  constructor(private readonly db: DatabaseService) {
    this.categories = new CrudService(db, 'categories', 'category_id');
    this.restaurants = new CrudService(db, 'restaurants', 'restaurant_id');
    this.menuItems = new CrudService(db, 'menu_items', 'menu_item_id');
  }
  async restaurantDetail(id: string) {
    const restaurant = requireRow(
      (
        await this.db.query(
          'SELECT * FROM restaurants WHERE restaurant_id=$1',
          [id],
        )
      ).rows[0],
      'restaurant',
    );
    const menu = (
      await this.db.query(
        'SELECT * FROM menu_items WHERE restaurant_id=$1 ORDER BY category,name',
        [id],
      )
    ).rows;
    return { ...restaurant, menu_items: menu };
  }
  async menuDetail(id: string) {
    const item = requireRow(
      (
        await this.db.query('SELECT * FROM menu_items WHERE menu_item_id=$1', [
          id,
        ])
      ).rows[0],
      'menu item',
    );
    const groups = (
      await this.db.query(
        `SELECT g.*, COALESCE(json_agg(o ORDER BY o.sort_order) FILTER (WHERE o.option_id IS NOT NULL), '[]') options FROM customization_groups g LEFT JOIN customization_options o ON o.group_id=g.group_id AND o.is_active=true WHERE g.menu_item_id=$1 AND g.is_active=true GROUP BY g.group_id ORDER BY g.sort_order`,
        [id],
      )
    ).rows;
    return { ...item, customization_groups: groups };
  }
}

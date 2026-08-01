import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { CatalogModule } from './catalog/catalog.module';
import { CustomersModule } from './customers/customers.module';
import { RidersModule } from './riders/riders.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    DatabaseModule,
    CatalogModule,
    CustomersModule,
    RidersModule,
    OrdersModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

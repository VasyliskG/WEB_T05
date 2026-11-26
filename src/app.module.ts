import { Module } from '@nestjs/common';
import { GadgetsModule } from './gadgets/gadgets.module';
import { SharedModule } from './shared/shared.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [GadgetsModule, SharedModule, OrdersModule],
})
export class AppModule {}

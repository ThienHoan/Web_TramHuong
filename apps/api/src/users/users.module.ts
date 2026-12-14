import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { SupabaseModule } from '../supabase/supabase.module';
import { OrdersModule } from '../orders/orders.module';
import { StorageModule } from '../storage/storage.module';
import { ProfileAvatarService } from './profile-avatar.service';

@Module({
  imports: [SupabaseModule, OrdersModule, StorageModule],
  controllers: [UsersController],
  providers: [UsersService, ProfileAvatarService],
})
export class UsersModule {}

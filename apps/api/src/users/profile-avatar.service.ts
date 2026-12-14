import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { StorageService } from '../storage/storage.service';
import { UsersService } from './users.service';

@Injectable()
export class ProfileAvatarService {
  private readonly logger = new Logger(ProfileAvatarService.name);
  constructor(
    private readonly supabase: SupabaseService,
    private readonly storage: StorageService,
    private readonly users: UsersService,
  ) {}

  private async cleanup(id: string, url: string | null) {
    if (!url) return;
    try {
      await this.storage.deleteOwnedAvatar(id, url);
    } catch {
      this.logger.warn('Could not clean up an unused profile image');
    }
  }

  private async replace(
    id: string,
    previous: string | null,
    next: string | null,
  ) {
    let query = this.supabase
      .getClient()
      .from('users')
      .update({ avatar_url: next })
      .eq('id', id);
    query =
      previous === null
        ? query.is('avatar_url', null)
        : query.eq('avatar_url', previous);
    const { data, error } = await query.select('id').maybeSingle();
    if (error)
      throw new BadRequestException('Chưa cập nhật được ảnh đại diện.');
    // A different tab may have changed the avatar while the upload was running.
    if (!data)
      throw new ConflictException(
        'Ảnh đã được thay đổi ở nơi khác. Hãy tải lại hồ sơ.',
      );
  }

  async upload(id: string, file: Express.Multer.File) {
    const current = await this.users.findOne(id);
    const image = await this.storage.uploadAvatar(id, file);
    try {
      await this.replace(id, current.avatar_url ?? null, image.url);
    } catch (error) {
      await this.cleanup(id, image.url);
      throw error;
    }
    await this.cleanup(id, current.avatar_url ?? null);
    return { avatar_url: image.url };
  }

  async remove(id: string) {
    const current = await this.users.findOne(id);
    await this.replace(id, current.avatar_url ?? null, null);
    await this.cleanup(id, current.avatar_url ?? null);
    return { avatar_url: null };
  }
}

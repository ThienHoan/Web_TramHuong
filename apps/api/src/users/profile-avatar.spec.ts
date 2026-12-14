import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import { StorageService } from '../storage/storage.service';
import { SupabaseService } from '../supabase/supabase.service';
import { UsersService } from './users.service';
import { ProfileAvatarService } from './profile-avatar.service';

const id = '11111111-1111-4111-8111-111111111111';
const imageId = '22222222-2222-4222-8222-222222222222';
const base =
  'https://example.supabase.co/storage/v1/object/public/product-images/';
const file = (buffer: Buffer, mimetype = 'image/png') =>
  ({ buffer, size: buffer.length, mimetype }) as Express.Multer.File;
const makeImage = () =>
  sharp({
    create: { width: 1000, height: 700, channels: 3, background: '#60452f' },
  })
    .png()
    .withMetadata()
    .toBuffer();
function storageSetup() {
  const uploaded: Buffer[] = [];
  const upload = jest.fn((_path: string, buffer: Buffer) => {
    uploaded.push(buffer);
    return Promise.resolve({ error: null });
  });
  const remove = jest.fn().mockResolvedValue({ error: null });
  const service = new StorageService({
    get: (key: string) =>
      key === 'SUPABASE_URL' ? 'https://example.supabase.co' : 'fixture-key',
  } as ConfigService);
  (service as unknown as { supabase: unknown }).supabase = {
    storage: {
      from: () => ({
        upload,
        remove,
        getPublicUrl: (path: string) => ({ data: { publicUrl: base + path } }),
      }),
    },
  };
  return { service, upload, remove, uploaded };
}
describe('customer avatar files', () => {
  it('stores a 512px square WebP under the authenticated owner and removes metadata', async () => {
    const { service, upload, uploaded } = storageSetup();
    const result = await service.uploadAvatar(id, file(await makeImage()));
    expect(result.path).toMatch(
      new RegExp(`^avatars/${id}/[a-f0-9-]{36}\\.webp$`),
    );
    expect(result.url).toBe(base + result.path);
    expect(upload).toHaveBeenCalledTimes(1);
    const metadata = await sharp(uploaded[0]).metadata();
    expect(metadata).toMatchObject({ format: 'webp', width: 512, height: 512 });
    expect(metadata.exif).toBeUndefined();
  });
  it('rejects oversized, empty, unsupported and forged image bytes before upload', async () => {
    const { service, upload } = storageSetup();
    for (const invalid of [
      file(Buffer.alloc(2 * 1024 * 1024 + 1)),
      file(Buffer.alloc(0)),
      file(Buffer.from('<svg/>'), 'image/svg+xml'),
      file(Buffer.from('not a photo')),
    ]) {
      await expect(service.uploadAvatar(id, invalid)).rejects.toThrow();
    }
    expect(upload).not.toHaveBeenCalled();
  });
  it('only removes generated files belonging to this customer in the configured bucket', async () => {
    const { service, remove } = storageSetup();
    const path = `avatars/${id}/${imageId}.webp`;
    for (const url of [
      base + `avatars/another-user/${imageId}.webp`,
      base + 'products/optimized/image.webp',
      'https://foreign.test/' + path,
      base + path + '?other',
      base + `avatars/${id}/../other.webp`,
    ])
      await service.deleteOwnedAvatar(id, url);
    expect(remove).not.toHaveBeenCalled();
    await service.deleteOwnedAvatar(id, base + path);
    expect(remove).toHaveBeenCalledWith([path]);
  });
});
function profileSetup(
  result: { data: { id: string } | null; error: unknown } = {
    data: { id },
    error: null,
  },
) {
  const maybeSingle = jest.fn().mockResolvedValue(result);
  const query = {
    eq: jest.fn().mockReturnThis(),
    is: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnValue({ maybeSingle }),
  };
  const update = jest.fn().mockReturnValue(query);
  const supabase = {
    getClient: () => ({ from: () => ({ update }) }),
  } as unknown as SupabaseService;
  const previous = base + `avatars/${id}/${imageId}.webp`;
  const next = base + `avatars/${id}/33333333-3333-4333-8333-333333333333.webp`;
  const users = {
    findOne: jest.fn().mockResolvedValue({ avatar_url: previous }),
  } as unknown as UsersService;
  const storage = {
    uploadAvatar: jest.fn().mockResolvedValue({ url: next }),
    deleteOwnedAvatar: jest.fn().mockResolvedValue(undefined),
  };
  const service = new ProfileAvatarService(
    supabase,
    storage as unknown as StorageService,
    users,
  );
  return { service, query, update, storage, previous, next };
}
describe('profile avatar persistence', () => {
  it('changes only the owner avatar then cleans up the previous file', async () => {
    const { service, query, update, storage, previous, next } = profileSetup();
    expect(await service.upload(id, file(await makeImage()))).toEqual({
      avatar_url: next,
    });
    expect(update).toHaveBeenCalledWith({ avatar_url: next });
    expect(query.eq).toHaveBeenCalledWith('id', id);
    expect(query.eq).toHaveBeenCalledWith('avatar_url', previous);
    expect(storage.deleteOwnedAvatar).toHaveBeenCalledWith(id, previous);
  });
  it('rolls back the new file and preserves the old avatar after a concurrent change', async () => {
    const { service, storage, next, previous } = profileSetup({
      data: null,
      error: null,
    });
    await expect(service.upload(id, file(await makeImage()))).rejects.toThrow(
      'nơi khác',
    );
    expect(storage.deleteOwnedAvatar).toHaveBeenCalledWith(id, next);
    expect(storage.deleteOwnedAvatar).not.toHaveBeenCalledWith(id, previous);
  });
  it('rolls back the new file when the profile cannot be saved', async () => {
    const { service, storage, next } = profileSetup({
      data: null,
      error: { message: 'database error' },
    });
    await expect(service.upload(id, file(await makeImage()))).rejects.toThrow();
    expect(storage.deleteOwnedAvatar).toHaveBeenCalledWith(id, next);
  });
  it('detaches an avatar before attempting file cleanup', async () => {
    const { service, update, storage, previous } = profileSetup();
    expect(await service.remove(id)).toEqual({ avatar_url: null });
    expect(update).toHaveBeenCalledWith({ avatar_url: null });
    expect(storage.deleteOwnedAvatar).toHaveBeenCalledWith(id, previous);
  });
});

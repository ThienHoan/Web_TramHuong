import { UsersService } from './users.service';
import { SupabaseService } from '../supabase/supabase.service';

describe('profile updates', () => {
  const setup = () => {
    const eq = jest.fn().mockResolvedValue({ error: null });
    const update = jest.fn().mockReturnValue({ eq });
    const service = new UsersService({
      getClient: () => ({ from: () => ({ update }) }),
    } as unknown as SupabaseService);
    return { service, update };
  };
  it('updates contact details without requiring or replacing address fields', async () => {
    const { service, update } = setup();
    await service.updateProfile('customer-id', {
      full_name: '  Nguyễn Minh Anh  ',
      phone_number: '+84 900 123 456',
    });
    expect(update).toHaveBeenCalledWith({
      full_name: 'Nguyễn Minh Anh',
      phone_number: '+84 900 123 456',
    });
  });
  it('preserves a legacy district when updating the street address', async () => {
    const { service, update } = setup();
    await service.updateProfile('customer-id', {
      street_address: '12 Trần Hưng Đạo',
      district: 'Thành phố Huế',
    });
    expect(update).toHaveBeenCalledWith({
      street_address: '12 Trần Hưng Đạo',
      district: 'Thành phố Huế',
    });
  });
  it.each([
    { full_name: '' },
    { full_name: 'x'.repeat(121) },
    { full_name: 1 },
    { phone_number: '090' },
    { phone_number: '1234567<script>' },
    { province: { name: 'Huế' } },
    { avatar_url: 'javascript:alert(1)' },
  ])('rejects invalid input before writing: %j', async (data) => {
    const { service, update } = setup();
    await expect(
      service.updateProfile(
        'customer-id',
        data as Parameters<UsersService['updateProfile']>[1],
      ),
    ).rejects.toThrow();
    expect(update).not.toHaveBeenCalled();
  });
  it('does not pass privileged fields to the database', async () => {
    const eq = jest.fn().mockResolvedValue({ error: null });
    const update = jest.fn().mockReturnValue({ eq });
    const supabase = { getClient: () => ({ from: () => ({ update }) }) };
    const service = new UsersService(supabase as unknown as SupabaseService);
    await service.updateProfile('customer-id', {
      full_name: 'Customer',
      role: 'ADMIN',
      is_banned: false,
    } as Parameters<UsersService['updateProfile']>[1]);
    expect(update).toHaveBeenCalledWith({ full_name: 'Customer' });
    expect(eq).toHaveBeenCalledWith('id', 'customer-id');
  });
});

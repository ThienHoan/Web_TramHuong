import {
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ProfileAvatarService } from './profile-avatar.service';
import { OrdersService } from '../orders/orders.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';

const id = '11111111-1111-4111-8111-111111111111';
describe('authenticated avatar routes', () => {
  let app: INestApplication;
  const upload = jest
    .fn()
    .mockResolvedValue({ avatar_url: 'https://images.test/avatar.webp' });
  const remove = jest.fn().mockResolvedValue({ avatar_url: null });
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: {} },
        { provide: OrdersService, useValue: {} },
        { provide: ProfileAvatarService, useValue: { upload, remove } },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({
        canActivate(context: ExecutionContext) {
          const req = context.switchToHttp().getRequest<{
            headers: { authorization?: string };
            user?: { id: string; role: string };
          }>();
          if (req.headers.authorization !== 'Bearer fixture-token')
            throw new UnauthorizedException();
          req.user = { id, role: 'CUSTOMER' };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue(new RolesGuard(new Reflector()))
      .compile();
    app = module.createNestApplication();
    await app.init();
    await app.listen(0, '127.0.0.1');
  });
  afterAll(async () => {
    await app.close();
  });
  beforeEach(() => {
    jest.clearAllMocks();
  });
  it('rejects anonymous uploads and deletes before invoking storage', async () => {
    await request(await app.getUrl())
      .post('/users/profile/avatar')
      .attach('file', Buffer.from('photo'), 'avatar.png')
      .expect(401);
    await request(await app.getUrl())
      .delete('/users/profile/avatar')
      .expect(401);
    expect(upload).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });
  it('allows customers and takes owner exclusively from the verified session', async () => {
    await request(await app.getUrl())
      .post('/users/profile/avatar?userId=another-user')
      .auth('fixture-token', { type: 'bearer' })
      .attach('file', Buffer.from('photo'), {
        filename: 'avatar.png',
        contentType: 'image/png',
      })
      .expect(201);
    expect(upload).toHaveBeenCalledWith(
      id,
      expect.objectContaining({ mimetype: 'image/png' }),
    );
    await request(await app.getUrl())
      .delete('/users/profile/avatar?userId=another-user')
      .auth('fixture-token', { type: 'bearer' })
      .expect(200);
    expect(remove).toHaveBeenCalledWith(id);
  });
  it('rejects missing files, oversized multipart bodies and arbitrary owner fields', async () => {
    await request(await app.getUrl())
      .post('/users/profile/avatar')
      .auth('fixture-token', { type: 'bearer' })
      .expect(400);
    await request(await app.getUrl())
      .post('/users/profile/avatar')
      .auth('fixture-token', { type: 'bearer' })
      .attach('file', Buffer.alloc(2 * 1024 * 1024 + 1), 'large.png')
      .expect(413);
    await request(await app.getUrl())
      .post('/users/profile/avatar')
      .auth('fixture-token', { type: 'bearer' })
      .field('userId', 'another-user')
      .attach('file', Buffer.from('photo'), 'avatar.png')
      .expect(400);
    expect(upload).not.toHaveBeenCalled();
  });
});

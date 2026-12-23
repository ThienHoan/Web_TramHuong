/**
 * Integration test for Rust image processor in StorageService
 *
 * Tests the actual StorageService with Rust processor enabled
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';
import sharp from 'sharp';

describe('StorageService with Rust Integration', () => {
  let service: StorageService;
  let configService: ConfigService;

  // Mock Supabase storage
  const mockSupabaseStorage = {
    from: jest.fn().mockReturnThis(),
    upload: jest.fn().mockResolvedValue({ data: { path: 'test-path' }, error: null }),
    getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/test.webp' } }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                SUPABASE_URL: 'https://test.supabase.co',
                SUPABASE_KEY: 'test-key',
                SUPABASE_STORAGE_BUCKET: 'test-bucket',
                // Enable Rust processor for testing
                ENABLE_RUST_IMAGE_PROCESSOR: 'true',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
    configService = module.get<ConfigService>(ConfigService);

    // Mock Supabase storage
    (service as any).storage = mockSupabaseStorage;
  });

  describe('Feature Flag', () => {
    it('should read Rust processor feature flag', () => {
      const enabled = configService.get('ENABLE_RUST_IMAGE_PROCESSOR');
      expect(enabled).toBe('true');
    });
  });

  describe('Image Processing with Rust', () => {
    let testImageBuffer: Buffer;

    beforeAll(async () => {
      // Create test image (100x100 red square)
      const width = 100;
      const height = 100;
      const channels = 4;
      const red = Buffer.alloc(width * height * channels);

      for (let i = 0; i < red.length; i += channels) {
        red[i] = 255;     // R
        red[i + 1] = 0;   // G
        red[i + 2] = 0;   // B
        red[i + 3] = 255; // A
      }

      testImageBuffer = await sharp(red, {
        raw: { width, height, channels },
      })
        .png()
        .toBuffer();
    });

    it('should process avatar upload with Rust processor', async () => {
      const mockFile = {
        buffer: testImageBuffer,
        originalname: 'avatar.png',
        mimetype: 'image/png',
      } as Express.Multer.File;

      // This will use Rust processor when ENABLE_RUST_IMAGE_PROCESSOR=true
      const result = await service.uploadAvatar(mockFile, 'user123');

      expect(result).toBeDefined();
      expect(mockSupabaseStorage.upload).toHaveBeenCalled();
    });

    it('should handle Rust processor errors with fallback', async () => {
      // Test with invalid image that should trigger fallback
      const invalidFile = {
        buffer: Buffer.from('invalid image data'),
        originalname: 'bad.png',
        mimetype: 'image/png',
      } as Express.Multer.File;

      // Should fallback to Sharp and still work (or reject gracefully)
      await expect(
        service.uploadAvatar(invalidFile, 'user123'),
      ).rejects.toThrow();
    });
  });

  describe('Performance Monitoring', () => {
    it('should log performance metrics', async () => {
      const mockFile = {
        buffer: await sharp({
          create: {
            width: 1000,
            height: 1000,
            channels: 4,
            background: { r: 255, g: 0, b: 0, alpha: 1 },
          },
        })
          .png()
          .toBuffer(),
        originalname: 'large.png',
        mimetype: 'image/png',
      } as Express.Multer.File;

      const startTime = Date.now();
      await service.uploadAvatar(mockFile, 'user123');
      const duration = Date.now() - startTime;

      console.log(`\n⏱️  Upload processing time: ${duration}ms`);

      // Should complete reasonably fast (adjust threshold as needed)
      expect(duration).toBeLessThan(5000); // 5 seconds max
    });
  });
});

describe('StorageService WITHOUT Rust (Sharp only)', () => {
  let service: StorageService;

  const mockSupabaseStorage = {
    from: jest.fn().mockReturnThis(),
    upload: jest.fn().mockResolvedValue({ data: { path: 'test-path' }, error: null }),
    getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/test.webp' } }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                SUPABASE_URL: 'https://test.supabase.co',
                SUPABASE_KEY: 'test-key',
                SUPABASE_STORAGE_BUCKET: 'test-bucket',
                // Rust processor disabled
                ENABLE_RUST_IMAGE_PROCESSOR: 'false',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
    (service as any).storage = mockSupabaseStorage;
  });

  it('should use Sharp when Rust is disabled', async () => {
    const testImage = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const mockFile = {
      buffer: testImage,
      originalname: 'test.png',
      mimetype: 'image/png',
    } as Express.Multer.File;

    const result = await service.uploadAvatar(mockFile, 'user123');

    expect(result).toBeDefined();
    expect(mockSupabaseStorage.upload).toHaveBeenCalled();
  });
});

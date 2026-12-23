import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { downloadPublicImage } from './remote-image';
import { Database } from '../common/types/database.types';

// Import Rust image processor
import {
  ImageProcessor as RustImageProcessor,
  hasSafeRasterSignature as rustHasSafeRasterSignature,
} from '@web-tramhuong/image-processor';

/** True only for JPEG, PNG or WebP magic bytes (the formats sharp may decode here). */
export function hasSafeRasterSignature(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 12) return false;
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const png = buffer
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp =
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP';
  return jpeg || png || webp;
}

@Injectable()
export class StorageService {
  private supabase: SupabaseClient<Database>;
  private readonly BUCKET_NAME = 'product-images';
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
  ];
  private readonly useRustProcessor: boolean;
  private readonly logger = new Logger(StorageService.name);

  constructor(private configService: ConfigService) {
    // Use service role key for admin operations
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const serviceRoleKey = this.configService.get<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    );

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Supabase credentials not configured');
    }

    this.supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Feature flag for Rust image processor
    // Support both old (ENABLE_RUST_IMAGE_PROCESSOR) and new (USE_RUST_IMAGE) variable names
    const oldFlag = this.configService.get<string>(
      'ENABLE_RUST_IMAGE_PROCESSOR',
    );
    const newFlag = this.configService.get<string>('USE_RUST_IMAGE');
    this.useRustProcessor = (newFlag || oldFlag) === 'true';

    if (this.useRustProcessor) {
      this.logger.log('🦀 Rust image processor enabled');
    } else {
      this.logger.log('📦 Using Sharp image processor (default)');
    }
  }

  /**
   * Upload product image to Supabase Storage
   * @param file - The uploaded file
   * @param _userId - The ID of the admin user uploading (logged for audit)
   */
  async uploadProductImage(
    file: Express.Multer.File,
  ): Promise<{ url: string; path: string }> {
    // Validate file
    this.validateImage(file);

    return this.storeOptimizedImage(file.buffer);
  }

  async uploadAvatar(
    userId: string,
    file: Express.Multer.File,
  ): Promise<{ url: string; path: string }> {
    if (!/^[a-f0-9-]{36}$/i.test(userId))
      throw new BadRequestException('Invalid user');
    if (
      !file?.buffer?.length ||
      file.size > 2 * 1024 * 1024 ||
      file.buffer.length > 2 * 1024 * 1024
    )
      throw new BadRequestException(
        'Ảnh phải có dung lượng từ 1 byte đến 2 MB.',
      );
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ||
      !hasSafeRasterSignature(file.buffer)
    )
      throw new BadRequestException('Hãy chọn ảnh JPG, PNG hoặc WebP.');

    let buffer: Buffer;

    if (this.useRustProcessor) {
      try {
        this.logger.debug('🦀 Processing avatar with Rust');

        // Validate with Rust
        if (!rustHasSafeRasterSignature(file.buffer)) {
          throw new BadRequestException('Hãy chọn ảnh JPG, PNG hoặc WebP.');
        }

        // Load and validate format
        const processor = new RustImageProcessor(file.buffer);
        const metadata = processor.metadata() as { format?: string };

        if (!['jpeg', 'png', 'webp'].includes(metadata.format || '')) {
          throw new Error('Unsupported image');
        }

        // Process: rotate, resize, convert to WebP (methods don't chain)
        processor.rotate();
        processor.resize(512, 512, { fit: 'cover' });
        buffer = await processor.toWebp({ quality: 82 });

        this.logger.debug('✅ Rust processing successful');
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        this.logger.warn(
          `⚠️ Rust processing failed, falling back to Sharp: ${errorMessage}`,
        );

        // Fallback to Sharp
        try {
          const image = sharp(file.buffer, {
            limitInputPixels: 16_000_000,
            animated: false,
            failOn: 'error',
          });
          const metadata = await image.metadata();
          if (
            !['jpeg', 'png', 'webp'].includes(metadata.format || '') ||
            (metadata.pages || 1) > 1
          )
            throw new Error('Unsupported image');
          buffer = await image
            .rotate()
            .resize(512, 512, { fit: 'cover' })
            .webp({ quality: 82 })
            .toBuffer();
        } catch {
          throw new BadRequestException(
            'Không đọc được ảnh. Hãy chọn ảnh JPG, PNG hoặc WebP hợp lệ.',
          );
        }
      }
    } else {
      // Original Sharp implementation
      try {
        const image = sharp(file.buffer, {
          limitInputPixels: 16_000_000,
          animated: false,
          failOn: 'error',
        });
        const metadata = await image.metadata();
        if (
          !['jpeg', 'png', 'webp'].includes(metadata.format || '') ||
          (metadata.pages || 1) > 1
        )
          throw new Error('Unsupported image');
        buffer = await image
          .rotate()
          .resize(512, 512, { fit: 'cover' })
          .webp({ quality: 82 })
          .toBuffer();
      } catch {
        throw new BadRequestException(
          'Không đọc được ảnh. Hãy chọn ảnh JPG, PNG hoặc WebP hợp lệ.',
        );
      }
    }

    // Reuse the existing public image bucket; customer files have their own namespace.
    const path = `avatars/${userId}/${randomUUID()}.webp`;
    const bucket = this.supabase.storage.from(this.BUCKET_NAME);
    const { error } = await bucket.upload(path, buffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) throw new BadRequestException('Chưa lưu được ảnh đại diện.');
    return { path, url: bucket.getPublicUrl(path).data.publicUrl };
  }

  async deleteOwnedAvatar(userId: string, url: string): Promise<void> {
    // Never follow or delete a customer-supplied external URL or another user's file.
    const base = this.supabase.storage
      .from(this.BUCKET_NAME)
      .getPublicUrl(`avatars/${userId}/`).data.publicUrl;
    if (
      !url.startsWith(base) ||
      !/^[a-f0-9-]{36}\.webp$/i.test(url.slice(base.length))
    )
      return;
    const path = `avatars/${userId}/${url.slice(base.length)}`;
    const { error } = await this.supabase.storage
      .from(this.BUCKET_NAME)
      .remove([path]);
    if (error) throw new BadRequestException('Chưa dọn được ảnh đại diện cũ.');
  }

  async importRemoteImage(
    source: string,
  ): Promise<{ url: string; path: string; reused?: boolean }> {
    const image = await downloadPublicImage(source);
    const url = new URL(source);
    const storageUrl = new URL(this.configService.get<string>('SUPABASE_URL')!);
    const prefix = '/storage/v1/object/public/product-images/';
    const ownedPath = url.pathname.startsWith(prefix)
      ? url.pathname.slice(prefix.length)
      : '';
    if (
      url.origin === storageUrl.origin &&
      /^products\/optimized\/[a-f0-9-]{36}\.webp$/.test(ownedPath)
    ) {
      return { url: url.origin + url.pathname, path: ownedPath, reused: true };
    }
    return this.storeOptimizedImage(image.buffer);
  }

  async storeOptimizedImage(
    buffer: Buffer,
  ): Promise<{ url: string; path: string }> {
    let main: Buffer;
    let thumbnail: Buffer;
    // Checked before sharp sees the bytes: AVIF/HEIF/SVG/GIF/TIFF decoders in the
    // pinned sharp 0.34.5 have known CVEs, so only JPEG, PNG and WebP reach libvips.
    if (!hasSafeRasterSignature(buffer))
      throw new BadRequestException(
        'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
      );

    if (this.useRustProcessor) {
      try {
        this.logger.debug('🦀 Processing product image with Rust');

        // Validate with Rust
        if (!rustHasSafeRasterSignature(buffer)) {
          throw new BadRequestException(
            'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
          );
        }

        // Load and validate format
        const processor = new RustImageProcessor(buffer);
        const metadata = processor.metadata() as { format?: string };

        if (!['jpeg', 'png', 'webp'].includes(metadata.format || '')) {
          throw new Error('Unsupported image');
        }

        // Process main image: rotate, resize to max 1600x1600, convert to WebP
        processor.rotate();
        processor.resize(1600, 1600, {
          fit: 'inside',
          withoutEnlargement: true,
        });
        main = await processor.toWebp({ quality: 82, effort: 4 });

        // Process thumbnail from main
        const thumbProcessor = new RustImageProcessor(main);
        thumbProcessor.resize(480, 480, {
          fit: 'inside',
          withoutEnlargement: true,
        });
        thumbnail = await thumbProcessor.toWebp({ quality: 78 });

        this.logger.debug('✅ Rust processing successful');
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        this.logger.warn(
          `⚠️ Rust processing failed, falling back to Sharp: ${errorMessage}`,
        );

        // Fallback to Sharp
        try {
          const image = sharp(buffer, {
            limitInputPixels: 60_000_000,
            animated: false,
            failOn: 'error',
          });
          const metadata = await image.metadata();
          if (!['jpeg', 'png', 'webp'].includes(metadata.format || ''))
            throw new Error('Unsupported image');
          main = await image
            .rotate()
            .resize({
              width: 1600,
              height: 1600,
              fit: 'inside',
              withoutEnlargement: true,
            })
            .webp({ quality: 82, effort: 4 })
            .toBuffer();
          thumbnail = await sharp(main)
            .resize({
              width: 480,
              height: 480,
              fit: 'inside',
              withoutEnlargement: true,
            })
            .webp({ quality: 78 })
            .toBuffer();
        } catch {
          throw new BadRequestException(
            'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
          );
        }
      }
    } else {
      // Original Sharp implementation
      try {
        const image = sharp(buffer, {
          limitInputPixels: 60_000_000,
          animated: false,
          failOn: 'error',
        });
        const metadata = await image.metadata();
        if (!['jpeg', 'png', 'webp'].includes(metadata.format || ''))
          throw new Error('Unsupported image');
        main = await image
          .rotate()
          .resize({
            width: 1600,
            height: 1600,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 82, effort: 4 })
          .toBuffer();
        thumbnail = await sharp(main)
          .resize({
            width: 480,
            height: 480,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 78 })
          .toBuffer();
      } catch {
        throw new BadRequestException(
          'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
        );
      }
    }

    const path = `products/optimized/${randomUUID()}.webp`;
    const thumbnailPath = path.replace(/\.webp$/, '-thumb.webp');
    const mainResult = await this.supabase.storage
      .from(this.BUCKET_NAME)
      .upload(path, main, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });
    if (mainResult.error)
      throw new BadRequestException('Không thể lưu ảnh vào Supabase Storage');
    const thumbResult = await this.supabase.storage
      .from(this.BUCKET_NAME)
      .upload(thumbnailPath, thumbnail, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });
    if (thumbResult.error) {
      await this.supabase.storage
        .from(this.BUCKET_NAME)
        .remove(
          path.startsWith('products/optimized/') &&
            !path.endsWith('-thumb.webp')
            ? [path, path.replace(/\.webp$/, '-thumb.webp')]
            : [path],
        );
      throw new BadRequestException(
        'Không thể lưu thumbnail vào Supabase Storage',
      );
    }
    return {
      url: this.supabase.storage.from(this.BUCKET_NAME).getPublicUrl(path).data
        .publicUrl,
      path,
    };
  }

  /**
   * Delete product image from Supabase Storage
   * @param path - The storage path of the image
   * @param _userId - The ID of the admin user deleting (logged for audit)
   */
  async deleteProductImage(path: string): Promise<void> {
    // Validate path to prevent directory traversal attacks
    if (!this.isValidProductImagePath(path)) {
      throw new ForbiddenException('Invalid file path');
    }

    // Existing products may share a public image URL (e.g. Excel imports).
    // Detaching an image in an editor must not remove another product's file.
    const publicUrl = this.supabase.storage
      .from(this.BUCKET_NAME)
      .getPublicUrl(path).data.publicUrl;
    const references = await this.supabase
      .from('products')
      .select('id')
      // products.images is jsonb, which needs a JSON literal rather than a Postgres array.
      .contains('images', JSON.stringify([publicUrl]))
      .limit(1);
    if (references.error)
      throw new BadRequestException(
        'Không kiểm tra được ảnh đang được sử dụng',
      );
    if (references.data.length) return;

    try {
      const { error } = await this.supabase.storage
        .from(this.BUCKET_NAME)
        .remove(
          path.startsWith('products/optimized/') &&
            !path.endsWith('-thumb.webp')
            ? [path, path.replace(/\.webp$/, '-thumb.webp')]
            : [path],
        );

      if (error) {
        throw new BadRequestException(`Delete failed: ${error.message}`);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException(`Failed to delete image: ${message}`);
    }
  }

  /**
   * Validate uploaded image file
   */
  private validateImage(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File size exceeds ${this.MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
      );
    }

    // Check mime type
    if (!this.ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPEG, PNG, WebP, and AVIF allowed',
      );
    }

    // Additional validation: check file buffer is not empty
    if (!file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('File is empty');
    }
  }

  /**
   * Validate that the path is a legitimate product image path
   * Prevents directory traversal attacks
   */
  private isValidProductImagePath(path: string): boolean {
    // Must start with 'products/'
    if (!path.startsWith('products/')) {
      return false;
    }

    // Must not contain directory traversal sequences
    if (path.includes('..') || path.includes('//')) {
      return false;
    }

    // Must have valid file extension
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
    const hasValidExt = validExtensions.some((ext) =>
      path.toLowerCase().endsWith(ext),
    );

    return hasValidExt;
  }
}

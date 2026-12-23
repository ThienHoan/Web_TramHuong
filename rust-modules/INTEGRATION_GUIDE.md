# Integration Guide: Rust Image Processor → StorageService

Step-by-step guide để tích hợp Rust image processor vào `apps/api/src/storage/storage.service.ts`.

## Overview

Chúng ta sẽ:
1. ✅ Add Rust module dependency
2. ✅ Update StorageService với feature flag
3. ✅ Add fallback mechanism
4. ✅ Update tests
5. ✅ Deploy với gradual rollout

## Step 1: Add Dependency (5 phút)

```bash
cd apps/api
pnpm add @web-tramhuong/image-processor@workspace:*
```

**Verify**:
```bash
pnpm list @web-tramhuong/image-processor
# Should show: @web-tramhuong/image-processor@0.1.0 -> rust-modules/image-processor
```

## Step 2: Update Environment Config (2 phút)

### apps/api/.env.example
```bash
# Add this line
RUST_IMAGE_PROCESSOR=false
```

### apps/api/.env
```bash
# Add this line
RUST_IMAGE_PROCESSOR=true  # Enable for local testing
```

## Step 3: Update StorageService (15 phút)

### File: `apps/api/src/storage/storage.service.ts`

#### 3.1. Add Imports

```typescript
// Add at top of file, after existing imports
import { ImageProcessor as RustImageProcessor } from '@web-tramhuong/image-processor';
import sharp from 'sharp';

// Keep existing hasSafeRasterSignature export
// or update to use Rust version:
export { hasSafeRasterSignature } from '@web-tramhuong/image-processor';
```

#### 3.2. Add Feature Flag

```typescript
@Injectable()
export class StorageService {
  private supabase: SupabaseClient<Database>;
  private readonly BUCKET_NAME = 'product-images';
  
  // 🆕 Add this
  private readonly USE_RUST_PROCESSOR = 
    this.configService.get<string>('RUST_IMAGE_PROCESSOR') === 'true';

  constructor(private configService: ConfigService) {
    // ... existing constructor code
    
    // 🆕 Log which processor is active
    if (this.USE_RUST_PROCESSOR) {
      console.log('🦀 Rust image processor enabled');
    }
  }
  
  // ... rest of class
}
```

#### 3.3. Update `uploadAvatar` Method

**Find this section** (around line 72-112):

```typescript
async uploadAvatar(
  userId: string,
  file: Express.Multer.File,
): Promise<{ url: string; path: string }> {
  // ... validation code ...
  
  let buffer: Buffer;
  try {
    // 🔄 REPLACE THIS BLOCK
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
  
  // ... rest of method
}
```

**WITH THIS**:

```typescript
async uploadAvatar(
  userId: string,
  file: Express.Multer.File,
): Promise<{ url: string; path: string }> {
  // ... validation code stays same ...
  
  let buffer: Buffer;
  
  if (this.USE_RUST_PROCESSOR) {
    try {
      // 🦀 Rust implementation
      const processor = new RustImageProcessor(file.buffer);
      const metadata = processor.metadata();
      
      if (!['jpeg', 'png', 'webp'].includes(metadata.format)) {
        throw new Error('Unsupported image');
      }
      
      buffer = await processor
        .rotate()
        .resize(512, 512, { fit: 'cover' })
        .toWebp({ quality: 82 });
        
    } catch (error) {
      // Fallback to Sharp on any Rust error
      console.warn('Rust processor failed, using Sharp fallback:', error);
      buffer = await this.processAvatarWithSharp(file.buffer);
    }
  } else {
    // Original Sharp implementation
    buffer = await this.processAvatarWithSharp(file.buffer);
  }
  
  // ... rest of method (upload to storage) stays same ...
}

// 🆕 Extract Sharp logic to separate method for fallback
private async processAvatarWithSharp(inputBuffer: Buffer): Promise<Buffer> {
  try {
    const image = sharp(inputBuffer, {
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
      
    return await image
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
```

#### 3.4. Update `storeOptimizedImage` Method

**Find this section** (around line 161-204):

```typescript
async storeOptimizedImage(
  buffer: Buffer,
): Promise<{ url: string; path: string }> {
  let main: Buffer;
  let thumbnail: Buffer;
  
  if (!hasSafeRasterSignature(buffer))
    throw new BadRequestException(
      'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
    );
    
  try {
    // 🔄 REPLACE THIS BLOCK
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
  
  // ... rest of method (upload to storage) stays same ...
}
```

**WITH THIS**:

```typescript
async storeOptimizedImage(
  buffer: Buffer,
): Promise<{ url: string; path: string }> {
  let main: Buffer;
  let thumbnail: Buffer;
  
  if (!hasSafeRasterSignature(buffer))
    throw new BadRequestException(
      'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
    );
  
  if (this.USE_RUST_PROCESSOR) {
    try {
      // 🦀 Rust implementation
      const startTime = Date.now();
      
      // Process main image
      const mainProcessor = new RustImageProcessor(buffer);
      const metadata = mainProcessor.metadata();
      
      if (!['jpeg', 'png', 'webp'].includes(metadata.format)) {
        throw new Error('Unsupported image');
      }
      
      main = await mainProcessor
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .toWebp({ quality: 82, effort: 4 });
      
      // Process thumbnail from main
      const thumbProcessor = new RustImageProcessor(main);
      thumbnail = await thumbProcessor
        .resize(480, 480, { fit: 'inside', withoutEnlargement: true })
        .toWebp({ quality: 78 });
      
      const duration = Date.now() - startTime;
      console.log(`✅ Rust processor: ${duration}ms`);
      
    } catch (error) {
      // Fallback to Sharp
      console.warn('Rust processor failed, using Sharp fallback:', error);
      const result = await this.processImageWithSharp(buffer);
      main = result.main;
      thumbnail = result.thumbnail;
    }
  } else {
    // Original Sharp implementation
    const result = await this.processImageWithSharp(buffer);
    main = result.main;
    thumbnail = result.thumbnail;
  }
  
  // ... rest of method (upload to storage) stays same ...
  const path = `products/optimized/${randomUUID()}.webp`;
  const thumbnailPath = path.replace(/\.webp$/, '-thumb.webp');
  // ... existing upload code ...
}

// 🆕 Extract Sharp logic for fallback
private async processImageWithSharp(
  inputBuffer: Buffer,
): Promise<{ main: Buffer; thumbnail: Buffer }> {
  try {
    const image = sharp(inputBuffer, {
      limitInputPixels: 60_000_000,
      animated: false,
      failOn: 'error',
    });
    const metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format || ''))
      throw new Error('Unsupported image');
      
    const main = await image
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
      
    const thumbnail = await sharp(main)
      .resize({
        width: 480,
        height: 480,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 78 })
      .toBuffer();
      
    return { main, thumbnail };
  } catch {
    throw new BadRequestException(
      'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP hợp lệ.',
    );
  }
}
```

## Step 4: Update Tests (10 phút)

### File: `apps/api/src/storage/storage.service.spec.ts` (nếu có)

Không cần thay đổi tests! API giống hệt nhau.

Chỉ cần đảm bảo env var được set trong tests:

```typescript
// At top of test file
process.env.RUST_IMAGE_PROCESSOR = 'false'; // Test with Sharp (stable)
// Or
process.env.RUST_IMAGE_PROCESSOR = 'true';  // Test with Rust
```

### Run tests

```bash
cd apps/api

# Test with Sharp (baseline)
RUST_IMAGE_PROCESSOR=false pnpm test -- storage.service.spec.ts

# Test with Rust
RUST_IMAGE_PROCESSOR=true pnpm test -- storage.service.spec.ts

# Both should pass!
```

## Step 5: Local Testing (15 phút)

### 5.1. Start API with Rust enabled

```bash
cd apps/api
export RUST_IMAGE_PROCESSOR=true  # or set in .env
pnpm start:dev
```

### 5.2. Test Upload

Use Postman, curl, or admin panel để upload một ảnh.

**Check logs** for:
```
🦀 Rust image processor enabled
✅ Rust processor: 35ms
```

vs Sharp:
```
Sharp processor: 150ms
```

### 5.3. Verify Output

- Check uploaded images in Supabase
- Compare quality with Sharp output
- Verify thumbnails generated correctly

## Step 6: Gradual Rollout (Production)

### Week 1: 10% Traffic

```typescript
// storage.service.ts
private readonly USE_RUST_PROCESSOR = 
  this.configService.get<string>('RUST_IMAGE_PROCESSOR') === 'true' &&
  Math.random() < 0.1; // 10% chance
```

**Monitor**:
- Error rate
- Fallback frequency
- Performance metrics
- Image quality issues

### Week 2: 50% Traffic

```typescript
Math.random() < 0.5; // 50% chance
```

### Week 3: 100% Traffic

```typescript
// Remove random check
private readonly USE_RUST_PROCESSOR = 
  this.configService.get<string>('RUST_IMAGE_PROCESSOR') === 'true';
```

## Monitoring

### Add Metrics (Optional)

```typescript
// storage.service.ts
private rustProcessorStats = {
  total: 0,
  success: 0,
  fallback: 0,
  avgDuration: 0,
};

private recordRustSuccess(duration: number) {
  this.rustProcessorStats.total++;
  this.rustProcessorStats.success++;
  this.rustProcessorStats.avgDuration = 
    (this.rustProcessorStats.avgDuration * (this.rustProcessorStats.total - 1) + duration) / 
    this.rustProcessorStats.total;
}

private recordRustFallback() {
  this.rustProcessorStats.total++;
  this.rustProcessorStats.fallback++;
}

// Add endpoint to check stats
getProcessorStats() {
  return {
    rust: this.rustProcessorStats,
    fallbackRate: this.rustProcessorStats.fallback / this.rustProcessorStats.total,
  };
}
```

## Rollback Plan

If issues occur:

### Immediate Rollback
```bash
# Set env var
export RUST_IMAGE_PROCESSOR=false

# Restart API
pm2 restart api
```

### Code Rollback
```bash
git revert <commit-hash>
git push
# Deploy
```

## Success Criteria

After 2 weeks at 100%:

- ✅ < 5% fallback rate
- ✅ 2x+ performance improvement
- ✅ Zero production incidents
- ✅ Image quality matches Sharp
- ✅ All tests passing

## Next Steps

After successful image-processor integration:

1. ✅ Start excel-processor module
2. ✅ Benchmark real production workload
3. ✅ Document lessons learned
4. ✅ Share results with team

## Support

- **Issues**: Check rust-modules/SETUP.md troubleshooting
- **Performance**: Compare logs (Rust vs Sharp duration)
- **Quality**: Visual inspection or pixel-diff tests

---

**Happy integrating! 🦀**

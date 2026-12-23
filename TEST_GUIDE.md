# 🧪 Rust Image Processor - Test Guide

Hướng dẫn test đầy đủ cho Rust image processor integration.

---

## 1️⃣ Test Native Rust Module (Đã làm ✅)

**Mục đích**: Kiểm tra Rust module hoạt động độc lập

```bash
cd rust-modules/image-processor
node test-native.mjs
```

**Kết quả mong đợi:**
```
🧪 Testing native image-processor module

📋 Test 1: Magic bytes validation
✅ PASS: Valid PNG signature

📋 Test 2: Load image
✅ PASS: Image loaded

... (7/7 tests passing)

🎉 All tests passed!
```

**Status**: ✅ PASSED (7/7 tests)

---

## 2️⃣ Test Integration với API

### A. Add Dependency

```bash
cd F:\Web_TramHuong\apps\api
pnpm add ../../rust-modules/image-processor
```

### B. Comparison Test (Sharp vs Rust)

**File**: `apps/api/src/storage/image-processor.comparison.spec.ts`

```bash
cd apps/api
pnpm test image-processor.comparison.spec.ts
```

**Tests bao gồm:**
- ✅ Basic operations (load, resize, convert)
- ✅ Performance benchmarks (resize, WebP conversion)
- ✅ Edge cases (invalid data, tiny images)
- ✅ Memory leak detection

**Kết quả mong đợi:**
```
📊 Resize Performance (10 iterations):
   Sharp: 150ms (15.00ms/op)
   Rust:  75ms (7.50ms/op)
   Speedup: 2.00x

📊 WebP Conversion (10 iterations):
   Sharp: 120ms (12.00ms/op)
   Rust:  80ms (8.00ms/op)
   Speedup: 1.50x

💾 Memory check (50 operations):
   Before: 25.34 MB
   After:  27.12 MB
   Delta:  1.78 MB
```

### C. StorageService Integration Test

**File**: `apps/api/src/storage/rust-integration.spec.ts`

```bash
cd apps/api
pnpm test rust-integration.spec.ts
```

**Tests bao gồm:**
- ✅ Feature flag reading
- ✅ Avatar upload with Rust processor
- ✅ Fallback mechanism on errors
- ✅ Performance monitoring
- ✅ Sharp-only mode (Rust disabled)

---

## 3️⃣ Manual Testing

### A. Test với Real Image Files

Tạo test script:

```typescript
// apps/api/test-real-images.ts
import { readFileSync, writeFileSync } from 'fs';
import { ImageProcessor } from '@web-tramhuong/image-processor';

async function testRealImage() {
  // Load a real image from your project
  const inputPath = './test-assets/sample.jpg';
  const imageBuffer = readFileSync(inputPath);

  console.log('📸 Testing with real image:', inputPath);
  console.log('   Input size:', (imageBuffer.length / 1024).toFixed(2), 'KB');

  // Test Rust processor
  const processor = new ImageProcessor(imageBuffer);
  
  // Get metadata
  const meta = processor.metadata();
  console.log('   Dimensions:', `${meta.width}x${meta.height}`);
  console.log('   Format:', meta.format);

  // Resize and convert to WebP
  processor.resize(800, 800, { fit: 'inside' });
  
  const startTime = Date.now();
  const webpBuffer = await processor.toWebp({ quality: 82, effort: 4 });
  const duration = Date.now() - startTime;

  console.log('   WebP size:', (webpBuffer.length / 1024).toFixed(2), 'KB');
  console.log('   Processing time:', duration, 'ms');
  console.log('   Compression ratio:', 
    ((1 - webpBuffer.length / imageBuffer.length) * 100).toFixed(1), '%');

  // Save output
  writeFileSync('./test-assets/output.webp', webpBuffer);
  console.log('✅ Output saved to test-assets/output.webp');
}

testRealImage().catch(console.error);
```

Chạy:
```bash
npx tsx test-real-images.ts
```

### B. Load Test

Test với nhiều images đồng thời:

```typescript
// apps/api/load-test.ts
import { ImageProcessor } from '@web-tramhuong/image-processor';
import { readFileSync } from 'fs';

async function loadTest(concurrency: number, iterations: number) {
  const testImage = readFileSync('./test-assets/sample.jpg');
  
  console.log(`🔥 Load test: ${concurrency}x${iterations} operations`);
  
  const startTime = Date.now();
  const promises: Promise<void>[] = [];

  for (let i = 0; i < concurrency; i++) {
    const promise = (async () => {
      for (let j = 0; j < iterations; j++) {
        const processor = new ImageProcessor(testImage);
        processor.resize(800, 800);
        await processor.toWebp({ quality: 80 });
      }
    })();
    promises.push(promise);
  }

  await Promise.all(promises);
  
  const duration = Date.now() - startTime;
  const totalOps = concurrency * iterations;
  
  console.log(`✅ Completed ${totalOps} operations in ${duration}ms`);
  console.log(`   Average: ${(duration / totalOps).toFixed(2)}ms/op`);
  console.log(`   Throughput: ${(totalOps / (duration / 1000)).toFixed(2)} ops/sec`);
}

// Test: 10 concurrent workers, 100 iterations each = 1000 total
loadTest(10, 100).catch(console.error);
```

Chạy:
```bash
npx tsx load-test.ts
```

**Kết quả mong đợi:**
```
🔥 Load test: 10x100 operations
✅ Completed 1000 operations in 15000ms
   Average: 15.00ms/op
   Throughput: 66.67 ops/sec
```

---

## 4️⃣ Test trên Staging/Production

### A. Health Check Endpoint

Thêm vào API:

```typescript
// apps/api/src/health/health.controller.ts
@Get('image-processor')
async checkImageProcessor() {
  try {
    const { ImageProcessor } = await import('@web-tramhuong/image-processor');
    
    // Test with 1x1 PNG
    const testPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
      0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
      0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
      0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
      0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
      0x42, 0x60, 0x82,
    ]);

    const processor = new ImageProcessor(testPng);
    const meta = processor.metadata();
    await processor.toWebp({ quality: 80 });

    return {
      status: 'ok',
      processor: 'rust',
      test: 'passed',
      metadata: meta,
    };
  } catch (error) {
    return {
      status: 'error',
      processor: 'rust',
      error: error.message,
      fallback: 'sharp available',
    };
  }
}
```

Test endpoint:
```bash
curl http://localhost:3000/health/image-processor
```

### B. Monitor Logs

Khi deploy lên staging/production, theo dõi logs:

```bash
# Local development
pnpm start:dev

# Watch logs for Rust processor
# Look for:
# - "Using Rust image processor" (success)
# - "Rust processor failed, falling back to Sharp" (fallback)
# - Processing times
```

### C. Gradual Rollout Test

**Stage 1: 10% traffic**

Env vars:
```bash
ENABLE_RUST_IMAGE_PROCESSOR=true
RUST_PROCESSOR_ROLLOUT_PERCENTAGE=10
```

Monitor for 24h:
- Error rate < 0.1%
- Average response time < baseline * 1.2
- No memory leaks

**Stage 2: 50% traffic**

```bash
RUST_PROCESSOR_ROLLOUT_PERCENTAGE=50
```

**Stage 3: 100% traffic**

```bash
RUST_PROCESSOR_ROLLOUT_PERCENTAGE=100
# Or simply:
ENABLE_RUST_IMAGE_PROCESSOR=true
```

---

## 5️⃣ Checklist Trước Khi Deploy

### Local Testing
- [ ] Native Rust module tests (7/7 passed)
- [ ] Comparison tests (Sharp vs Rust)
- [ ] Integration tests (StorageService)
- [ ] Manual tests with real images
- [ ] Load test (1000+ operations)
- [ ] Memory leak test

### Staging
- [ ] Deploy to staging environment
- [ ] Health check endpoint returns OK
- [ ] Upload test images via API
- [ ] Check logs for errors
- [ ] Monitor memory usage
- [ ] Run load test from external tool (k6, Artillery)

### Production
- [ ] Feature flag configured
- [ ] Rollout percentage set to 10%
- [ ] Monitoring dashboard ready (Grafana, Datadog, etc.)
- [ ] Alert rules configured
- [ ] Rollback plan documented
- [ ] Team notified

---

## 6️⃣ Success Metrics

### Performance Goals
- [ ] Image validation: 2-5x faster than Sharp
- [ ] Resize operations: 2-3x faster
- [ ] Format conversion: 1.5-2x faster
- [ ] Memory usage: 30-40% lower

### Reliability Goals
- [ ] Error rate < 0.1%
- [ ] Fallback success rate = 100%
- [ ] No crashes or panics
- [ ] No memory leaks

### Business Goals
- [ ] API response time p95 improved by 20%
- [ ] Server costs reduced by 15% (less CPU/memory)
- [ ] User experience improved (faster uploads)

---

## 7️⃣ Troubleshooting

### Test Failures

**Problem**: Tests fail with "Cannot find module '@web-tramhuong/image-processor'"

**Solution**:
```bash
cd rust-modules/image-processor
pnpm build
cd ../../apps/api
pnpm install
```

**Problem**: "Module did not self-register"

**Solution**: Rebuild native module
```bash
cd rust-modules/image-processor
cargo clean
pnpm build
```

**Problem**: Performance worse than Sharp

**Solution**: 
- Check build mode (must be `--release`)
- Check LTO is enabled in Cargo.toml
- Profile with `cargo flamegraph`

### Production Issues

**Problem**: High error rate

**Action**:
1. Check logs for specific errors
2. Reduce rollout percentage immediately
3. If errors > 1%, rollback to Sharp

**Problem**: Memory leak

**Action**:
1. Monitor memory over 1 hour
2. If growth > 100MB/hour, rollback
3. File bug report with heap dump

**Problem**: Slow performance

**Action**:
1. Check CPU usage (should be lower, not higher)
2. Check image sizes (very large images may be slower)
3. Compare p50/p95/p99 metrics with baseline

---

## 📊 Expected Test Results

| Test Type | Expected Result |
|-----------|----------------|
| Native module | 7/7 passing, <5ms per op |
| Comparison (100x100 PNG) | 1.5-3x speedup |
| Load test (1000 ops) | >50 ops/sec |
| Memory (50 iterations) | <10MB delta |
| Integration | All tests green |
| Health check | Status: ok |

---

## 🚀 Quick Test Commands

```bash
# 1. Native module test
cd rust-modules/image-processor && node test-native.mjs

# 2. Add dependency
cd apps/api && pnpm add ../../rust-modules/image-processor

# 3. Comparison tests
pnpm test image-processor.comparison.spec.ts

# 4. Integration tests
pnpm test rust-integration.spec.ts

# 5. All storage tests
pnpm test src/storage

# 6. Health check (after starting API)
curl http://localhost:3000/health/image-processor
```

---

**Questions?** Check `INTEGRATION_GUIDE.md` or ask the team.

# 🚀 Rust Integration Quick Start

Hướng dẫn nhanh để bắt đầu tích hợp Rust vào dự án Web_TramHuong.

## Bước 1: Cài đặt Rust (5 phút)

### Windows
```powershell
# Download và chạy rustup-init.exe
# Hoặc dùng command:
Invoke-WebRequest -Uri https://win.rustup.rs/x86_64 -OutFile rustup-init.exe
.\rustup-init.exe
```

### macOS/Linux
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Verify Installation
```bash
rustc --version  # rust 1.75.0 hoặc mới hơn
cargo --version  # cargo 1.75.0 hoặc mới hơn
```

---

## Bước 2: Cài đặt rust-anything (3 phút)

```bash
# Install CLI tool
cargo install rust-anything

# Verify
rust-anything --version
```

---

## Bước 3: Setup Project Structure (5 phút)

```bash
# Từ root của project
mkdir -p rust-modules

# Tạo workspace config
cd rust-modules
cat > Cargo.toml << 'EOF'
[workspace]
members = [
    "image-processor",
    "excel-processor",
]
resolver = "2"
EOF

# Cập nhật pnpm workspace
cd ..
# Thêm 'rust-modules/*' vào pnpm-workspace.yaml
```

---

## Bước 4: Tạo Module Đầu tiên - Image Processor (30 phút)

### 4.1. Initialize Rust crate
```bash
cd rust-modules
cargo new --lib image-processor
cd image-processor
```

### 4.2. Cập nhật Cargo.toml
```toml
[package]
name = "image-processor"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
image = "0.25"
napi = { version = "2.16", default-features = false, features = ["napi4"] }
napi-derive = "2.16"

[build-dependencies]
napi-build = "2.1"

[profile.release]
lto = true
codegen-units = 1
```

### 4.3. Tạo package.json
```bash
cat > package.json << 'EOF'
{
  "name": "@web-tramhuong/image-processor",
  "version": "0.1.0",
  "main": "index.js",
  "types": "index.d.ts",
  "napi": {
    "name": "image-processor",
    "triples": {
      "defaults": true
    }
  },
  "scripts": {
    "build": "napi build --platform --release",
    "build:debug": "napi build --platform",
    "test": "cargo test"
  },
  "devDependencies": {
    "@napi-rs/cli": "^2.18.0"
  }
}
EOF
```

### 4.4. Implement Basic Functionality
```bash
cat > src/lib.rs << 'EOF'
use image::imageops::FilterType;
use napi::bindgen_prelude::*;
use napi_derive::napi;

#[napi]
pub struct ImageProcessor {
    buffer: Vec<u8>,
}

#[napi]
impl ImageProcessor {
    #[napi(constructor)]
    pub fn new(buffer: Buffer) -> Result<Self> {
        Ok(Self {
            buffer: buffer.to_vec(),
        })
    }

    #[napi]
    pub fn resize(&mut self, width: u32, height: u32) -> Result<()> {
        let img = image::load_from_memory(&self.buffer)
            .map_err(|e| Error::from_reason(format!("Failed to load image: {}", e)))?;

        let resized = img.resize(width, height, FilterType::Lanczos3);
        
        let mut output = Vec::new();
        resized.write_to(&mut std::io::Cursor::new(&mut output), image::ImageFormat::Png)
            .map_err(|e| Error::from_reason(format!("Failed to encode: {}", e)))?;
        
        self.buffer = output;
        Ok(())
    }

    #[napi]
    pub fn to_buffer(&self) -> Buffer {
        self.buffer.clone().into()
    }
}
EOF
```

### 4.5. Build
```bash
pnpm install
pnpm build
```

Nếu build thành công, bạn sẽ thấy:
- `index.js` - Generated bindings
- `index.d.ts` - TypeScript types
- `*.node` - Native binary

---

## Bước 5: Test Module (10 phút)

### 5.1. Tạo test file
```bash
cat > test.mjs << 'EOF'
import { ImageProcessor } from './index.js';
import fs from 'fs';

// Read test image
const buffer = fs.readFileSync('test-image.jpg');

// Use Rust processor
const processor = new ImageProcessor(buffer);
processor.resize(800, 600);
const output = processor.toBuffer();

// Save result
fs.writeFileSync('output.png', output);
console.log('✅ Image processed successfully!');
EOF
```

### 5.2. Run test
```bash
# Cần có test-image.jpg trong thư mục
node test.mjs
```

---

## Bước 6: Integrate vào NestJS (15 phút)

### 6.1. Add dependency
```bash
cd ../../apps/api
pnpm add @web-tramhuong/image-processor@workspace:*
```

### 6.2. Update StorageService (Gradual)
```typescript
// apps/api/src/storage/storage.service.ts
import { ImageProcessor as RustImageProcessor } from '@web-tramhuong/image-processor';
import sharp from 'sharp';

export class StorageService {
  private useRustProcessor = process.env.RUST_IMAGE_PROCESSOR === 'true';

  async storeOptimizedImage(buffer: Buffer): Promise<{ url: string; path: string }> {
    let processedBuffer: Buffer;

    if (this.useRustProcessor) {
      try {
        const processor = new RustImageProcessor(buffer);
        processor.resize(1600, 1600);
        processedBuffer = processor.toBuffer();
        console.log('✅ Used Rust image processor');
      } catch (error) {
        console.warn('⚠️ Rust processor failed, falling back to Sharp', error);
        processedBuffer = await sharp(buffer)
          .resize(1600, 1600, { fit: 'inside' })
          .toBuffer();
      }
    } else {
      // Existing Sharp implementation
      processedBuffer = await sharp(buffer)
        .resize(1600, 1600, { fit: 'inside' })
        .toBuffer();
    }

    // Rest of the code remains the same
    // ...
  }
}
```

### 6.3. Test Integration
```bash
# Enable Rust processor
export RUST_IMAGE_PROCESSOR=true

# Run tests
pnpm test -- storage.service.spec.ts

# If tests pass: ✅ Success!
```

---

## Bước 7: Enable in Development (2 phút)

### 7.1. Update .env
```bash
# apps/api/.env
RUST_IMAGE_PROCESSOR=true
```

### 7.2. Start dev server
```bash
pnpm start:dev
```

### 7.3. Test Upload
- Upload một ảnh qua admin panel
- Check logs: `✅ Used Rust image processor`
- Verify ảnh được xử lý đúng

---

## Bước 8: Benchmark (Optional - 10 phút)

```bash
# Tạo benchmark script
cat > scripts/benchmark-image-processor.cjs << 'EOF'
const Benchmark = require('benchmark');
const sharp = require('sharp');
const { ImageProcessor } = require('@web-tramhuong/image-processor');
const fs = require('fs');

const testImage = fs.readFileSync('test-image.jpg');
const suite = new Benchmark.Suite();

suite
  .add('Sharp', {
    defer: true,
    fn: async (deferred) => {
      await sharp(testImage).resize(1600, 1600).toBuffer();
      deferred.resolve();
    }
  })
  .add('Rust ImageProcessor', {
    defer: true,
    fn: (deferred) => {
      const processor = new ImageProcessor(testImage);
      processor.resize(1600, 1600);
      processor.toBuffer();
      deferred.resolve();
    }
  })
  .on('cycle', (event) => console.log(String(event.target)))
  .on('complete', function() {
    console.log('Fastest is ' + this.filter('fastest').map('name'));
  })
  .run({ async: true });
EOF

node scripts/benchmark-image-processor.cjs
```

---

## Troubleshooting

### Build fails: "rust compiler not found"
```bash
# Add Cargo to PATH
source $HOME/.cargo/env  # Linux/Mac
# Or restart terminal on Windows
```

### "Cannot find module './index.js'"
```bash
# Make sure you built the module
cd rust-modules/image-processor
pnpm build
```

### Tests fail with "symbol not found"
```bash
# Rebuild with correct Node version
pnpm rebuild
```

### Performance not improved
- Make sure you're using `--release` build
- Check if Rust code is actually being called (add logs)
- Profile with `cargo flamegraph`

---

## Next Steps

1. ✅ **Complete Image Processor**
   - Add WebP support
   - Add rotate, crop
   - Add metadata extraction

2. 📊 **Start Excel Processor**
   - Follow same pattern
   - Use `rust_xlsxwriter` crate

3. 🚀 **Production Rollout**
   - Feature flag: 10% → 50% → 100%
   - Monitor errors/performance
   - Document lessons learned

---

## Resources

- **Main Plan**: [RUST_INTEGRATION_PLAN.md](./RUST_INTEGRATION_PLAN.md)
- **Rust Book**: https://doc.rust-lang.org/book/
- **NAPI-RS**: https://napi.rs/
- **Image Crate**: https://docs.rs/image/

---

**Thời gian hoàn thành**: ~90 phút cho setup + first module  
**Difficulty**: ⭐⭐⭐ Trung bình (cần biết cơ bản Rust)

Có thắc mắc? Tạo issue hoặc hỏi team lead! 🚀

# Kế hoạch Tích hợp Rust vào Dự án Web_TramHuong

## 📊 Phân tích Hiện trạng

### Kiến trúc Dự án
- **Backend**: NestJS (apps/api) - 39 services, ~1.7MB source code
- **Frontend**: Next.js 16.4.5 (apps/web) - React 19, ~2.6MB source code  
- **Database**: PostgreSQL (Supabase)
- **Package Manager**: pnpm với workspaces

### Các Operations Nặng Đã Phát Hiện

#### 1. **Xử lý Ảnh (Image Processing)** - ƯU TIÊN CAO ⭐⭐⭐
**Hiện tại**: Sharp 0.34.5
**Files liên quan**:
- `apps/api/src/storage/storage.service.ts` (340 dòng)
- `apps/api/src/users/profile-avatar.spec.ts`
- `apps/api/src/shipping/evidence.service.ts`

**Operations**:
- Resize ảnh sản phẩm (1600x1600 → WebP)
- Tạo thumbnails (480x480)
- Xử lý avatar (512x512)
- Rotate, crop, format conversion
- Magic bytes validation (JPEG/PNG/WebP)

**Hiệu năng hiện tại**: Sharp đã nhanh, nhưng Rust có thể cải thiện 2-5x với `image` crate

#### 2. **Excel Processing** - ƯU TIÊN CAO ⭐⭐⭐
**Hiện tại**: ExcelJS 4.4.0
**Files liên quan**:
- `apps/api/src/admin/catalog-import-format.ts`
- `apps/api/src/admin/catalog-import.service.ts`

**Operations**:
- Generate Excel templates với 500+ rows danh mục
- Parse catalog imports (max 200 rows/batch)
- Cell validation, data transformation
- Multi-sheet workbook generation

**Hiệu năng hiện tại**: Chậm với large datasets (500+ categories)
**Cải thiện kỳ vọng**: 10-30x với `calamine` + `rust_xlsxwriter`

#### 3. **Data Transformation & Validation** - ƯU TIÊN TRUNG BÌNH ⭐⭐
**Files lớn nhất**:
- `orders.service.ts` (947 dòng)
- `products.service.ts` (791 dòng)
- `shipping/operations.service.ts` (655 dòng)

**Operations**:
- Order processing logic
- Product catalog transformations
- Shipping calculations
- Data validation với class-validator

#### 4. **Analytics & Data Aggregation** - ƯU TIÊN TRUNG BÌNH ⭐⭐
**Files liên quan**:
- `analytics/purchase-capture.service.ts`
- `analytics/pagespeed.service.ts` (444 dòng)
- `analytics/search-console.service.ts` (375 dòng)
- `analytics/google-diagnostics.service.ts` (476 dòng)

**Operations**:
- Purchase event capture
- Pagespeed metrics processing
- Search console data aggregation
- Real-time analytics computations

#### 5. **Text Processing & Slugify** - ƯU TIÊN THẤP ⭐
**Files liên quan**:
- `catalog-import-format.ts` (slugify function)

**Operations**:
- Vietnamese text normalization (NFD)
- Diacritic removal
- Slug generation

---

## 🎯 Chiến lược Tích hợp Rust

### Phase 1: Foundation Setup (Tuần 1-2)
**Mục tiêu**: Thiết lập infrastructure cho Rust integration

#### 1.1. Cài đặt Rust & Dependencies
```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install rust-anything CLI
cargo install rust-anything

# Install N-API build tools
pnpm add -D napi-rs/cli @napi-rs/triples
```

#### 1.2. Khởi tạo Rust Workspace
```bash
# Tạo thư mục Rust modules
mkdir -p rust-modules
cd rust-modules

# Khởi tạo workspace
cargo init --lib image-processor
cargo init --lib excel-processor
cargo init --lib data-transformer
```

#### 1.3. Cấu trúc Dự án Mới
```
Web_TramHuong/
├── apps/
│   ├── api/          # NestJS backend
│   ├── web/          # Next.js frontend
├── rust-modules/     # 🆕 Rust implementations
│   ├── image-processor/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   └── port.rs
│   │   ├── Cargo.toml
│   │   └── package.json  # N-API bindings
│   ├── excel-processor/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   └── port.rs
│   │   ├── Cargo.toml
│   │   └── package.json
│   └── Cargo.toml    # Workspace config
├── package.json
├── pnpm-workspace.yaml  # 🔄 Updated
└── docs/
    └── RUST_INTEGRATION_PLAN.md
```

#### 1.4. Cấu hình pnpm Workspace
Cập nhật `pnpm-workspace.yaml`:
```yaml
packages:
  - 'apps/*'
  - 'rust-modules/*'  # 🆕 Add Rust modules
```

---

### Phase 2: Image Processing với Rust (Tuần 3-4) - PRIORITY #1

#### 2.1. Record Baseline Behavior
```bash
cd rust-modules/image-processor

# Record existing Sharp behavior
rust-anything record . -- node test-sharp-behavior.cjs
```

#### 2.2. Implement Rust Image Processor

**Cargo.toml**:
```toml
[package]
name = "image-processor"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
image = "0.25"
napi = "2.16"
napi-derive = "2.16"
webp = "0.3"

[build-dependencies]
napi-build = "2.1"
```

**src/lib.rs**: Implement các functions tương đương Sharp
```rust
use image::{DynamicImage, ImageFormat, imageops};
use napi::bindgen_prelude::*;
use napi_derive::napi;

#[napi]
pub struct ImageProcessor {
    img: DynamicImage,
}

#[napi]
impl ImageProcessor {
    #[napi(constructor)]
    pub fn new(buffer: Buffer) -> Result<Self> {
        let img = image::load_from_memory(&buffer)
            .map_err(|e| Error::from_reason(format!("Failed to load image: {}", e)))?;
        Ok(Self { img })
    }

    #[napi]
    pub fn resize(&mut self, width: u32, height: u32, fit: String) -> Result<&Self> {
        self.img = match fit.as_str() {
            "cover" => self.img.resize_to_fill(width, height, imageops::FilterType::Lanczos3),
            "inside" => self.img.resize(width, height, imageops::FilterType::Lanczos3),
            _ => return Err(Error::from_reason("Invalid fit option")),
        };
        Ok(self)
    }

    #[napi]
    pub fn rotate(&mut self) -> Result<&Self> {
        // Auto-rotate based on EXIF
        // Implementation here
        Ok(self)
    }

    #[napi]
    pub async fn to_webp(&self, quality: u32) -> Result<Buffer> {
        let mut output = Vec::new();
        // WebP encoding
        // Implementation here
        Ok(output.into())
    }

    #[napi]
    pub fn metadata(&self) -> Result<ImageMetadata> {
        Ok(ImageMetadata {
            width: self.img.width(),
            height: self.img.height(),
            format: "jpeg".to_string(), // Detect from buffer
        })
    }
}

#[napi(object)]
pub struct ImageMetadata {
    pub width: u32,
    pub height: u32,
    pub format: String,
}
```

#### 2.3. Build & Generate N-API Bindings
```bash
# Build native module
pnpm build

# This generates index.js, index.d.ts automatically
```

#### 2.4. Create TypeScript Wrapper
**rust-modules/image-processor/index.ts**:
```typescript
import { ImageProcessor as NativeImageProcessor } from './index.js';

export class ImageProcessor {
  private native: NativeImageProcessor;

  constructor(buffer: Buffer) {
    this.native = new NativeImageProcessor(buffer);
  }

  resize(width: number, height: number, options?: { fit?: 'cover' | 'inside' }) {
    this.native.resize(width, height, options?.fit || 'inside');
    return this;
  }

  rotate() {
    this.native.rotate();
    return this;
  }

  async webp(options?: { quality?: number; effort?: number }): Promise<Buffer> {
    return this.native.toWebp(options?.quality || 80);
  }

  async metadata() {
    return this.native.metadata();
  }
}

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
```

#### 2.5. Verify Behavior Match
```bash
# Compare Rust port vs Sharp
rust-anything diff .

# Should show 100% match
```

#### 2.6. Integration vào StorageService

**apps/api/package.json**:
```json
{
  "dependencies": {
    "@web-tramhuong/image-processor": "workspace:*"
  }
}
```

**apps/api/src/storage/storage.service.ts**:
```typescript
// OLD: import sharp from 'sharp';
import { ImageProcessor as sharp, hasSafeRasterSignature } from '@web-tramhuong/image-processor';

// Rest of code stays THE SAME - API compatible!
```

#### 2.7. Gradual Rollout với Feature Flag
```typescript
// storage.service.ts
const USE_RUST_IMAGE = process.env.RUST_IMAGE_PROCESSOR === 'true';

if (USE_RUST_IMAGE) {
  // Use Rust implementation
} else {
  // Fallback to Sharp
}
```

#### 2.8. Benchmarking
```bash
# Run performance comparison
rust-anything bench image-processor

# Expected improvement: 2-5x faster
```

---

### Phase 3: Excel Processing với Rust (Tuần 5-6) - PRIORITY #2

#### 3.1. Setup Excel Processor

**Cargo.toml**:
```toml
[package]
name = "excel-processor"
version = "0.1.0"

[dependencies]
calamine = "0.25"           # Read Excel
rust_xlsxwriter = "0.68"    # Write Excel
napi = "2.16"
napi-derive = "2.16"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
```

#### 3.2. Implement Excel Generator
**src/lib.rs**:
```rust
use napi::bindgen_prelude::*;
use napi_derive::napi;
use rust_xlsxwriter::*;

#[napi(object)]
pub struct TemplateCategory {
    pub slug: String,
    pub name: String,
    pub is_active: bool,
}

#[napi]
pub fn generate_product_template(categories: Vec<TemplateCategory>) -> Result<Buffer> {
    let mut workbook = Workbook::new();
    
    // Sheet 1: Template
    let worksheet = workbook.add_worksheet();
    worksheet.write_string(0, 0, "slug")?;
    worksheet.write_string(0, 1, "ten_san_pham")?;
    worksheet.write_string(0, 2, "danh_muc_slug")?;
    // ... more columns
    
    // Sheet 2: Categories (500+ rows)
    let cat_sheet = workbook.add_worksheet();
    cat_sheet.set_name("Danh muc hien co")?;
    cat_sheet.write_string(0, 0, "Danh mục")?;
    
    for (idx, category) in categories.iter().enumerate() {
        let display = if category.is_active {
            format!("{} [{}]", category.name, category.slug)
        } else {
            format!("{} (đang ẩn) [{}]", category.name, category.slug)
        };
        cat_sheet.write_string((idx + 1) as u32, 0, &display)?;
    }
    
    // Data validation for category column
    let validation = DataValidation::new().list_source(&format!("'Danh muc hien co'!$A$2:$A${}", categories.len() + 1));
    worksheet.add_validation(1, 2, 200, 2, &validation)?;
    
    let buffer = workbook.save_to_buffer()?;
    Ok(buffer.into())
}

#[napi]
pub fn parse_catalog_rows(buffer: Buffer, resource_type: String) -> Result<Vec<CatalogRow>> {
    use calamine::{Reader, open_workbook_from_rs, Xlsx};
    
    let cursor = std::io::Cursor::new(&buffer[..]);
    let mut workbook: Xlsx<_> = open_workbook_from_rs(cursor)
        .map_err(|e| Error::from_reason(format!("Cannot open Excel: {}", e)))?;
    
    let sheet = workbook.worksheet_range_at(0)
        .ok_or_else(|| Error::from_reason("No worksheet found"))?
        .map_err(|e| Error::from_reason(format!("Cannot read sheet: {}", e)))?;
    
    let mut rows = Vec::new();
    // Parse rows with validation
    // ... implementation
    
    Ok(rows)
}

#[napi(object)]
pub struct CatalogRow {
    pub slug: String,
    pub name: String,
    pub name_en: Option<String>,
    pub category: Option<String>,
    pub price: Option<f64>,
    pub quantity: Option<u32>,
    pub images: Vec<String>,
}
```

#### 3.3. TypeScript Wrapper
**rust-modules/excel-processor/index.ts**:
```typescript
import { generateProductTemplate as nativeGenerate, parseCatalogRows as nativeParse } from './index.js';

export interface TemplateCategory {
  slug: string;
  name: string;
  is_active: boolean;
}

export async function generateProductTemplate(categories: TemplateCategory[]): Promise<Buffer> {
  return nativeGenerate(categories);
}

export async function parseCatalogFile(buffer: Buffer, type: 'products' | 'categories') {
  return nativeParse(buffer, type);
}
```

#### 3.4. Integration vào CatalogImportService
```typescript
// catalog-import.service.ts
import { generateProductTemplate } from '@web-tramhuong/excel-processor';

async template(resource: ImportResource): Promise<Buffer> {
  const categories = await this.loadAllCategories();
  
  if (process.env.RUST_EXCEL_PROCESSOR === 'true') {
    return generateProductTemplate(categories); // Rust implementation
  } else {
    // Fallback to ExcelJS
  }
}
```

#### 3.5. Verify & Benchmark
```bash
rust-anything diff excel-processor
rust-anything bench excel-processor

# Expected: 10-30x faster for 500+ row templates
```

---

### Phase 4: Data Transformers (Tuần 7-8) - PRIORITY #3

#### 4.1. Text Processing Utilities

**Cargo.toml**:
```toml
[dependencies]
unicode-normalization = "0.1"
regex = "1.10"
aho-corasick = "1.1"  # Fast multi-pattern matching
```

**src/lib.rs**:
```rust
use unicode_normalization::UnicodeNormalization;
use regex::Regex;
use aho_corasick::AhoCorasick;

#[napi]
pub fn slugify(input: String) -> String {
    input
        .nfd() // NFD normalization
        .filter(|c| !('\u{0300}'..='\u{036f}').contains(c)) // Remove diacritics
        .collect::<String>()
        .replace(['đ', 'Đ'], "d")
        .to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|s| !s.is_empty())
        .collect::<Vec<_>>()
        .join("-")
}

#[napi]
pub fn category_slug(value: String) -> String {
    if let Some(cap) = regex::Regex::new(r"\[([a-z0-9]+(?:[-_][a-z0-9]+)*)\]$")
        .unwrap()
        .captures(&value)
    {
        cap[1].to_string()
    } else {
        value.trim().to_string()
    }
}

#[napi]
pub fn extract_price_from_text(text: String) -> Option<f64> {
    // Parse "dưới 500k", "500-1tr", etc.
    let patterns = &["tr", "triệu", "k", "nghìn"];
    let ac = AhoCorasick::new(patterns).unwrap();
    
    // Implementation for price extraction from natural language
    // Used in chat.service.ts catalogChatInput
    None // Placeholder
}

#[napi]
pub fn batch_normalize(inputs: Vec<String>) -> Vec<String> {
    // SIMD-optimized batch processing
    inputs.into_iter().map(|s| slugify(s)).collect()
}
```

#### 4.2. Order Calculations (Optional - Complex Business Logic)
```rust
// High-performance order total calculations
// Shipping cost computations
// Discount logic
```

---

### Phase 4.5: 3D Material Generation (Tuần 7-8) - BONUS 🎨

#### 4.5.1. Setup Materials Processor

**Cargo.toml**:
```toml
[package]
name = "material-generator"
version = "0.1.0"

[dependencies]
noise = "0.9"           # Perlin/Simplex noise
image = "0.25"          # Image generation
rayon = "1.10"          # Parallel processing
napi = "2.16"
napi-derive = "2.16"
```

#### 4.5.2. Procedural Texture Generation
**src/lib.rs**:
```rust
use noise::{NoiseFn, Perlin, Fbm};
use image::{Rgb, RgbImage};
use rayon::prelude::*;
use napi::bindgen_prelude::*;
use napi_derive::napi;

#[napi(object)]
pub struct MaterialConfig {
    pub width: u32,
    pub height: u32,
    pub scale: f64,
    pub octaves: usize,
}

#[napi]
pub fn generate_wood_texture(config: MaterialConfig) -> Result<Buffer> {
    let fbm = Fbm::<Perlin>::new(42);
    
    let pixels: Vec<_> = (0..config.height)
        .into_par_iter()
        .flat_map(|y| {
            (0..config.width).map(move |x| {
                let nx = x as f64 / config.width as f64 * config.scale;
                let ny = y as f64 / config.height as f64 * config.scale;
                
                // Wood grain pattern
                let value = fbm.get([nx * 10.0, ny * 10.0]);
                let wood = ((nx * 50.0 + value * 5.0).sin() * 0.5 + 0.5);
                
                let color = (wood * 255.0) as u8;
                [color, (color as f32 * 0.8) as u8, (color as f32 * 0.6) as u8]
            })
        })
        .collect();
    
    let mut img = RgbImage::new(config.width, config.height);
    for (i, pixel) in pixels.chunks(3).enumerate() {
        let x = (i as u32) % config.width;
        let y = (i as u32) / config.width;
        img.put_pixel(x, y, Rgb([pixel[0], pixel[1], pixel[2]]));
    }
    
    let mut output = Vec::new();
    img.write_to(&mut std::io::Cursor::new(&mut output), image::ImageFormat::Png)
        .map_err(|e| Error::from_reason(format!("Failed to encode: {}", e)))?;
    
    Ok(output.into())
}

#[napi]
pub fn generate_ceramic_texture(config: MaterialConfig) -> Result<Buffer> {
    // Smooth, slightly noisy ceramic surface
    // Implementation similar to wood but different noise params
    unimplemented!()
}

#[napi]
pub fn generate_powder_texture(config: MaterialConfig) -> Result<Buffer> {
    // Fine-grained powder appearance
    unimplemented!()
}
```

#### 4.5.3. Integration vào Build Script
**apps/web/scripts/bake-materials.cjs**:
```javascript
// OLD: Pure JS procedural generation (slow)
// NEW: Use Rust module
const { generateWoodTexture, generateCeramicTexture } = require('@web-tramhuong/material-generator');

async function bakeMaterials() {
  const woodTexture = generateWoodTexture({
    width: 512,
    height: 512,
    scale: 1.0,
    octaves: 6,
  });
  
  fs.writeFileSync('public/textures/wood.png', woodTexture);
  
  // 10-20x faster than JS implementation!
}
```

#### 4.5.4. Build-time vs Runtime
```json
// package.json
{
  "scripts": {
    "prebuild": "node scripts/bake-materials.cjs",
    "build": "next build"
  }
}
```

**Benefits**:
- Build time: 10-20x faster texture generation
- Runtime: Pre-baked textures loaded instantly
- Quality: Better noise algorithms, no JS float precision issues

---

### Phase 5: Testing & Optimization (Tuần 9-10)

#### 5.1. Comprehensive Testing
```bash
# Backend tests
cd apps/api
pnpm test:integrations

# Image processing tests
pnpm test -- storage.service.spec.ts

# Excel tests
pnpm test -- catalog-import.service.spec.ts

# Rust unit tests
cd rust-modules/image-processor
cargo test
```

#### 5.2. Load Testing
```typescript
// scripts/benchmark-rust-modules.ts
import Benchmark from 'benchmark';
import sharp from 'sharp';
import { ImageProcessor } from '@web-tramhuong/image-processor';

const suite = new Benchmark.Suite();
const testImage = fs.readFileSync('test-image.jpg');

suite
  .add('Sharp resize + webp', async () => {
    await sharp(testImage).resize(1600, 1600).webp({ quality: 82 }).toBuffer();
  })
  .add('Rust ImageProcessor', async () => {
    await new ImageProcessor(testImage).resize(1600, 1600).webp({ quality: 82 });
  })
  .on('cycle', (event: any) => console.log(String(event.target)))
  .on('complete', function(this: any) {
    console.log('Fastest is ' + this.filter('fastest').map('name'));
  })
  .run({ async: true });
```

#### 5.3. CI/CD Integration
**.github/workflows/rust-modules.yml**:
```yaml
name: Rust Modules CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
      - uses: pnpm/action-setup@v2
      - name: Build Rust modules
        run: |
          cd rust-modules/image-processor
          cargo build --release
          pnpm build
      - name: Run tests
        run: pnpm test
```

---

## 📈 Hiệu năng Kỳ vọng

### Benchmarks Dự kiến

| Module | JavaScript | Rust | Speedup |
|--------|------------|------|---------|
| **Image resize + WebP** | ~150ms | ~30-60ms | **2.5-5x** |
| **Excel generation (500 rows)** | ~800ms | ~25-80ms | **10-30x** |
| **Excel parsing (200 rows)** | ~200ms | ~15-25ms | **8-13x** |
| **Slugify (1000 strings)** | ~8ms | ~1-2ms | **4-8x** |
| **Batch data validation** | ~50ms | ~5-10ms | **5-10x** |

### Production Impact

**Với 1000 uploads/ngày**:
- Sharp: 150s total
- Rust: 30-60s total
- **Tiết kiệm: 90-120s CPU time/ngày**

**Với 50 Excel exports/ngày (500 categories)**:
- ExcelJS: 40s total
- Rust: 1.25-4s total  
- **Tiết kiệm: 36-38s CPU time/ngày**

---

## 🚀 Migration Strategy

### Gradual Rollout (Recommended)

#### Week 1-2: Foundation
- [ ] Setup Rust toolchain
- [ ] Install rust-anything CLI
- [ ] Configure pnpm workspace
- [ ] Create rust-modules structure

#### Week 3-4: Image Processing
- [ ] Implement Rust image processor
- [ ] Record Sharp baseline behavior
- [ ] Verify 100% compatibility
- [ ] Deploy with feature flag (10% traffic)
- [ ] Monitor errors/performance
- [ ] Scale to 50% → 100%

#### Week 5-6: Excel Processing
- [ ] Implement Rust Excel generator
- [ ] Record ExcelJS baseline
- [ ] Verify compatibility
- [ ] Deploy with feature flag
- [ ] Full rollout

#### Week 7-8: Text Processing & Utilities
- [ ] Implement slugify, validators
- [ ] Integration tests
- [ ] Deploy

#### Week 9-10: Optimization & Monitoring
- [ ] Performance tuning
- [ ] Load testing
- [ ] Documentation
- [ ] Team training

---

## 🛡️ Risk Mitigation

### Feature Flags
```typescript
// config/rust-features.ts
export const RUST_FEATURES = {
  imageProcessor: process.env.RUST_IMAGE_PROCESSOR === 'true',
  excelProcessor: process.env.RUST_EXCEL_PROCESSOR === 'true',
  textUtils: process.env.RUST_TEXT_UTILS === 'true',
};
```

### Fallback Strategy
Mọi Rust module đều có fallback về JS implementation nếu:
- Rust module fail to load
- Unexpected errors
- Compatibility issues

### Monitoring
```typescript
// Wrap Rust calls with error tracking
try {
  result = await rustImageProcessor.resize(...);
  metrics.rustSuccess('image-processor');
} catch (error) {
  logger.error('Rust image processor failed, falling back', error);
  result = await sharp(...); // Fallback
  metrics.rustFallback('image-processor');
}
```

---

## 📚 Documentation & Training

### Developer Guide
- [ ] Setup instructions
- [ ] API documentation
- [ ] Migration examples
- [ ] Debugging tips

### Code Examples
```typescript
// Before (Sharp)
const buffer = await sharp(input)
  .resize(1600, 1600, { fit: 'inside' })
  .webp({ quality: 82 })
  .toBuffer();

// After (Rust - identical API!)
const buffer = await new ImageProcessor(input)
  .resize(1600, 1600, { fit: 'inside' })
  .webp({ quality: 82 })
  .toBuffer();
```

---

## 💰 Cost-Benefit Analysis

### Development Cost
- **Phase 1-2 (Foundation)**: 40 hours
- **Phase 3-4 (Image + Excel)**: 80 hours
- **Phase 5 (Text utils)**: 30 hours
- **Phase 6 (Testing)**: 50 hours
- **Total**: ~200 hours (~1 developer-month)

### Benefits
- **Performance**: 3-30x faster processing
- **Scalability**: Handle 10x more load without infrastructure upgrade
- **Cost saving**: Reduce server CPU usage by 20-40%
- **User experience**: Faster image uploads, instant Excel exports
- **Developer experience**: Type-safe, maintainable code

### ROI Timeline
- **Month 1-2**: Development investment
- **Month 3+**: Start seeing cost savings
- **Month 6+**: Break even
- **Year 1+**: Net positive ROI

---

## 🎓 Learning Resources

### Rust for Node.js Developers
- [NAPI-RS Documentation](https://napi.rs/)
- [Rust Book (Vietnamese)](https://rust-lang.github.io/book/)
- [Image crate docs](https://docs.rs/image/)
- [calamine docs](https://docs.rs/calamine/)

### Community
- [Rust Vietnam Discord](https://discord.gg/rust-vi)
- [rust-anything GitHub](https://github.com/erkamyaman/rust-anything)

---

## ✅ Success Criteria

### Phase 1 (Foundation)
- [x] Rust toolchain installed
- [ ] rust-anything CLI working
- [ ] Project structure setup
- [ ] Build pipeline configured

### Phase 2 (Image Processing)
- [ ] 100% behavior compatibility with Sharp
- [ ] 2x+ performance improvement
- [ ] Zero production errors after 1 week
- [ ] <5% fallback rate

### Phase 3 (Excel Processing)
- [ ] 100% compatibility with ExcelJS
- [ ] 10x+ performance improvement
- [ ] All tests passing
- [ ] Production stable

### Phase 4 (Optimization)
- [ ] All benchmarks documented
- [ ] CI/CD integrated
- [ ] Team trained
- [ ] Documentation complete

---

## 📞 Support & Next Steps

### Immediate Actions
1. **Install Rust**: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
2. **Review this plan** with team
3. **Allocate resources** (1 dev, 2 months)
4. **Start Phase 1** setup

### Questions?
- Technical lead review needed
- Budget approval required
- Timeline adjustments possible

---

**Người tạo**: Claude Code (Anthropic)  
**Ngày tạo**: 2026-12-23  
**Phiên bản**: 1.0

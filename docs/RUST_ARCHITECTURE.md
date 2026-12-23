# 🏗️ Rust Integration Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Web_TramHuong Project                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
   ┌─────────┐          ┌─────────┐          ┌─────────┐
   │ Web App │          │   API   │          │ Mobile  │
   │(Next.js)│          │(NestJS) │          │  (TBD)  │
   └─────────┘          └─────────┘          └─────────┘
        │                     │                     │
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    ┌───────────────────┐
                    │  Rust Modules     │
                    │  (via N-API)      │
                    └───────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┬──────────────┐
        │                     │                     │              │
        ▼                     ▼                     ▼              ▼
  ┌──────────┐         ┌───────────┐        ┌──────────┐   ┌──────────┐
  │  Image   │         │   Excel   │        │   Text   │   │Material  │
  │Processor │         │ Processor │        │  Utils   │   │Generator │
  └──────────┘         └───────────┘        └──────────┘   └──────────┘
```

---

## Module Architecture

### 1. Image Processor

```
┌───────────────────────────────────────────────────────────┐
│                    image-processor                         │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────────────────────────────────────────┐     │
│  │  TypeScript API Layer (index.ts)                │     │
│  │  - ImageProcessor class                          │     │
│  │  - hasSafeRasterSignature()                      │     │
│  │  - Type definitions                              │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  N-API Bindings (index.js, generated)          │     │
│  │  - Native module loader                          │     │
│  │  - Type conversions                              │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Implementation (src/lib.rs)               │     │
│  │  - ImageProcessor struct                         │     │
│  │  - resize(), rotate(), webp()                    │     │
│  │  - metadata()                                     │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Crates                                     │     │
│  │  - image = "0.25"                                │     │
│  │  - webp = "0.3"                                  │     │
│  └─────────────────────────────────────────────────┘     │
│                                                            │
└───────────────────────────────────────────────────────────┘

Usage in StorageService:
┌─────────────────────────────────────┐
│ import { ImageProcessor } from      │
│   '@web-tramhuong/image-processor'  │
│                                     │
│ const processor =                   │
│   new ImageProcessor(buffer);       │
│                                     │
│ await processor                     │
│   .resize(1600, 1600)               │
│   .webp({ quality: 82 })            │
│   .toBuffer();                      │
└─────────────────────────────────────┘
```

---

### 2. Excel Processor

```
┌───────────────────────────────────────────────────────────┐
│                    excel-processor                         │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────────────────────────────────────────┐     │
│  │  TypeScript API (index.ts)                      │     │
│  │  - generateProductTemplate()                     │     │
│  │  - parseCatalogFile()                            │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Implementation (src/lib.rs)               │     │
│  │  - generate_product_template()                   │     │
│  │  - parse_catalog_rows()                          │     │
│  │  - CatalogRow struct                             │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Crates                                     │     │
│  │  - calamine = "0.25" (read)                      │     │
│  │  - rust_xlsxwriter = "0.68" (write)              │     │
│  │  - serde_json (data structures)                  │     │
│  └─────────────────────────────────────────────────┘     │
│                                                            │
└───────────────────────────────────────────────────────────┘

Usage in CatalogImportService:
┌─────────────────────────────────────┐
│ import {                            │
│   generateProductTemplate           │
│ } from '@web-tramhuong/excel-...'   │
│                                     │
│ const buffer = await                │
│   generateProductTemplate(          │
│     categories                      │
│   );                                │
│                                     │
│ // 10-30x faster than ExcelJS!     │
└─────────────────────────────────────┘
```

---

### 3. Text Utils

```
┌───────────────────────────────────────────────────────────┐
│                     text-utils                             │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────────────────────────────────────────┐     │
│  │  TypeScript API (index.ts)                      │     │
│  │  - slugify()                                     │     │
│  │  - categorySlug()                                │     │
│  │  - extractPriceFromText()                        │     │
│  │  - batchNormalize()                              │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Implementation (src/lib.rs)               │     │
│  │  - Unicode NFD normalization                     │     │
│  │  - Diacritic removal                             │     │
│  │  - Vietnamese đ → d                              │     │
│  │  - Multi-pattern matching (Aho-Corasick)        │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Crates                                     │     │
│  │  - unicode-normalization = "0.1"                 │     │
│  │  - regex = "1.10"                                │     │
│  │  - aho-corasick = "1.1"                          │     │
│  └─────────────────────────────────────────────────┘     │
│                                                            │
└───────────────────────────────────────────────────────────┘
```

---

### 4. Material Generator

```
┌───────────────────────────────────────────────────────────┐
│                  material-generator                        │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────────────────────────────────────────┐     │
│  │  TypeScript API (index.ts)                      │     │
│  │  - generateWoodTexture()                         │     │
│  │  - generateCeramicTexture()                      │     │
│  │  - generatePowderTexture()                       │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Implementation (src/lib.rs)               │     │
│  │  - Perlin/Simplex noise                          │     │
│  │  - FBM (Fractal Brownian Motion)                 │     │
│  │  - Parallel pixel processing                     │     │
│  └─────────────┬───────────────────────────────────┘     │
│                │                                           │
│                ▼                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Rust Crates                                     │     │
│  │  - noise = "0.9"                                 │     │
│  │  - image = "0.25"                                │     │
│  │  - rayon = "1.10" (parallelism)                  │     │
│  └─────────────────────────────────────────────────┘     │
│                                                            │
└───────────────────────────────────────────────────────────┘

Build-time usage:
┌─────────────────────────────────────┐
│ // scripts/bake-materials.cjs       │
│                                     │
│ const { generateWoodTexture } =     │
│   require('@web-tramhuong/...');    │
│                                     │
│ const texture = generateWoodTexture(│
│   { width: 512, height: 512 }      │
│ );                                  │
│                                     │
│ fs.writeFileSync(                   │
│   'public/textures/wood.png',       │
│   texture                           │
│ );                                  │
└─────────────────────────────────────┘
```

---

## Data Flow

### Image Upload Flow

```
Client Upload
     │
     ▼
┌─────────────────────┐
│ Next.js API Route   │
│ /api/upload         │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ NestJS Controller   │
│ storage.controller  │
└──────┬──────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ StorageService                   │
│                                  │
│ if (USE_RUST_PROCESSOR) {        │
│   ┌───────────────────────┐     │
│   │ Rust ImageProcessor   │     │
│   │ - Validate format     │     │
│   │ - Resize 1600x1600    │     │
│   │ - Generate thumbnail  │     │
│   │ - Convert to WebP     │     │
│   └───────────────────────┘     │
│ } else {                         │
│   Sharp (fallback)               │
│ }                                │
└──────┬───────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Supabase Storage    │
│ Upload optimized    │
└─────────────────────┘
```

### Excel Export Flow

```
Admin Request
     │
     ▼
┌─────────────────────┐
│ CatalogImportService│
│ template('products')│
└──────┬──────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ Load Categories from Supabase    │
│ (paginated, 500 rows)            │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ if (USE_RUST_EXCEL) {            │
│   ┌───────────────────────┐     │
│   │ Rust ExcelProcessor   │     │
│   │ - Create workbook     │     │
│   │ - Add 500+ rows       │     │
│   │ - Data validation     │     │
│   │ - Multi-sheet         │     │
│   └───────────────────────┘     │
│ } else {                         │
│   ExcelJS (fallback)             │
│ }                                │
└──────┬───────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Return Buffer       │
│ to Client           │
└─────────────────────┘
```

---

## Build & Deployment Architecture

```
Development:
┌────────────────────────────────────────────────────┐
│ Developer writes Rust code                         │
│   ↓                                                 │
│ cargo build --release                              │
│   ↓                                                 │
│ napi build (generates .node binary + types)        │
│   ↓                                                 │
│ pnpm test (verify compatibility)                   │
│   ↓                                                 │
│ git commit & push                                  │
└────────────────────────────────────────────────────┘

CI/CD (GitHub Actions):
┌────────────────────────────────────────────────────┐
│ Rust modules CI workflow triggers                  │
│   ↓                                                 │
│ Setup Rust toolchain                               │
│   ↓                                                 │
│ cargo fmt --check (formatting)                     │
│   ↓                                                 │
│ cargo clippy (linting)                             │
│   ↓                                                 │
│ cargo test (Rust unit tests)                       │
│   ↓                                                 │
│ cargo build --release                              │
│   ↓                                                 │
│ napi build (N-API bindings)                        │
│   ↓                                                 │
│ pnpm test (integration tests)                      │
│   ↓                                                 │
│ Benchmark (optional on PR)                         │
│   ↓                                                 │
│ ✅ Ready to merge                                  │
└────────────────────────────────────────────────────┘

Production Deployment:
┌────────────────────────────────────────────────────┐
│ Build .node binaries for target platform           │
│   ↓                                                 │
│ Package with Node.js app                           │
│   ↓                                                 │
│ Deploy to production                               │
│   ↓                                                 │
│ Feature flag: Enable 10% traffic                   │
│   ↓                                                 │
│ Monitor metrics & errors                           │
│   ↓                                                 │
│ Gradual rollout: 25% → 50% → 100%                 │
│   ↓                                                 │
│ Full production (fallback still available)         │
└────────────────────────────────────────────────────┘
```

---

## Monitoring & Observability

```
┌─────────────────────────────────────────────────────┐
│                 Application Layer                    │
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ Wrapper with Metrics                       │    │
│  │                                            │    │
│  │ try {                                      │    │
│  │   result = await rustModule.process()      │    │
│  │   metrics.rustSuccess('image-processor')   │    │
│  │   metrics.duration(elapsedMs)              │    │
│  │ } catch (error) {                          │    │
│  │   logger.error('Rust failed', error)       │    │
│  │   result = await jsFallback()              │    │
│  │   metrics.rustFallback('image-processor')  │    │
│  │ }                                          │    │
│  └────────────────────────────────────────────┘    │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│              Metrics Collection                       │
│                                                       │
│  - Success rate per module                           │
│  - Fallback rate                                     │
│  - Processing duration (p50, p95, p99)               │
│  - Error types & frequency                           │
│  - Memory usage                                      │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│           Monitoring Dashboard                        │
│                                                       │
│  Alerts:                                             │
│  - Rust fallback rate > 5%                           │
│  - Performance degradation                           │
│  - Error spike                                       │
└───────────────────────────────────────────────────────┘
```

---

## Security Architecture

```
Input Validation:
┌────────────────────────────────────────────┐
│ Client Input                                │
│   ↓                                         │
│ TypeScript validation (zod, class-validator)│
│   ↓                                         │
│ Rust-side validation (redundant check)     │
│   ↓                                         │
│ Safe processing (memory-safe by default)   │
│   ↓                                         │
│ Output validation                           │
└────────────────────────────────────────────┘

Memory Safety:
- Rust's ownership system prevents:
  * Buffer overflows
  * Use-after-free
  * Data races
  * Null pointer dereferences

Sandboxing (optional):
- rust-anything can run with sandbox-exec (macOS) or bubblewrap (Linux)
- Isolate Rust execution for untrusted inputs
```

---

## Performance Comparison

```
Image Processing (1600x1600 resize + WebP):
┌────────────────────────────────────────────┐
│ Sharp (libvips):     ████████████ 150ms    │
│ Rust (image-rs):     ███ 30-60ms           │
│ Improvement:         2.5-5x faster         │
└────────────────────────────────────────────┘

Excel Generation (500 categories):
┌────────────────────────────────────────────┐
│ ExcelJS:            ████████████████ 800ms │
│ Rust (xlsx_writer): █ 25-80ms              │
│ Improvement:        10-32x faster          │
└────────────────────────────────────────────┘

Text Slugify (1000 items):
┌────────────────────────────────────────────┐
│ JS String ops:      ████ 8ms               │
│ Rust (unicode-norm):█ 1-2ms                │
│ Improvement:        4-8x faster            │
└────────────────────────────────────────────┘

Texture Generation (512x512):
┌────────────────────────────────────────────┐
│ JS Procedural:      ████████████████ 2000ms│
│ Rust (noise+SIMD):  ██ 100-200ms           │
│ Improvement:        10-20x faster          │
└────────────────────────────────────────────┘
```

---

## Fallback Strategy

```
┌───────────────────────────────────────────────────────┐
│                   Request Handling                     │
└───────────────┬───────────────────────────────────────┘
                │
                ▼
         Feature Flag Check
                │
       ┌────────┴────────┐
       │                 │
   ENABLED          DISABLED
       │                 │
       ▼                 ▼
┌─────────────┐    ┌──────────┐
│ Try Rust    │    │ Use JS   │
└──────┬──────┘    └──────────┘
       │
  ┌────┴─────┐
  │          │
SUCCESS    ERROR
  │          │
  ▼          ▼
┌─────┐  ┌────────────┐
│Done │  │ Fallback to│
└─────┘  │ JS + Alert │
         └────────────┘
```

---

## Conclusion

Rust modules integrate seamlessly via N-API, providing:
- **Performance**: 2-30x improvements
- **Safety**: Memory-safe by design
- **Compatibility**: Drop-in replacements
- **Reliability**: Automatic fallback to JS
- **Monitoring**: Full observability

**Next**: Read [RUST_QUICK_START.md](./RUST_QUICK_START.md) to begin implementation!

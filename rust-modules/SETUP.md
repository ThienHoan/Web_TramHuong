# Rust Modules Setup Guide

## Prerequisites

Before building Rust modules, you need:

1. **Rust toolchain** (rustc + cargo)
2. **Node.js 18+** (already installed)
3. **pnpm** (already installed)

## Step 1: Install Rust

### Windows (PowerShell as Administrator)

```powershell
# Option A: Run automated setup script
.\setup-rust.ps1

# Option B: Manual installation
# Download and run rustup-init.exe
Invoke-WebRequest -Uri https://win.rustup.rs/x86_64 -OutFile $env:TEMP\rustup-init.exe
& $env:TEMP\rustup-init.exe
```

### macOS/Linux

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
```

### Verify Installation

```bash
rustc --version  # Should show rust 1.75.0 or newer
cargo --version  # Should show cargo 1.75.0 or newer
```

## Step 2: Install pnpm Dependencies

```bash
# From project root
pnpm install
```

This will install `@napi-rs/cli` for the image-processor module.

## Step 3: Build Rust Modules

### Build image-processor

```bash
cd rust-modules/image-processor

# Development build (faster, includes debug symbols)
pnpm build:debug

# Production build (optimized, slower to compile)
pnpm build
```

**Expected output:**
- `image-processor.win32-x64-msvc.node` (or `.linux`/`.darwin` on other platforms)
- `index.js` (generated N-API bindings)
- `index.d.ts` (TypeScript types)

### Build all modules

```bash
# From rust-modules/ directory
cargo build --release

# Then build N-API bindings for each
cd image-processor && pnpm build
# ... repeat for other modules
```

## Step 4: Test

```bash
cd rust-modules/image-processor

# Run Rust unit tests
cargo test

# Run integration test (requires build first)
node test.mjs
```

## Step 5: Link to API

```bash
cd ../../apps/api

# Add dependency
pnpm add @web-tramhuong/image-processor@workspace:*

# Verify it's linked
pnpm list @web-tramhuong/image-processor
```

## Troubleshooting

### "rustc: command not found"

Rust not installed or not in PATH.

**Solution**:
- Windows: Restart terminal after installation
- Linux/Mac: Run `source $HOME/.cargo/env`

### "napi command not found"

@napi-rs/cli not installed.

**Solution**:
```bash
cd rust-modules/image-processor
pnpm install
```

### Build fails with "linker error"

Missing C++ build tools.

**Solution**:
- Windows: Install Visual Studio Build Tools
- Linux: `sudo apt install build-essential`
- macOS: `xcode-select --install`

### "Cannot find module './index.js'"

Module not built yet.

**Solution**:
```bash
cd rust-modules/image-processor
pnpm build
```

### Image quality differs from Sharp

Different WebP encoder implementation.

**Solution**: Adjust quality settings or use PNG/JPEG if exact match required.

## CI/CD

GitHub Actions workflow is already configured:
- `.github/workflows/rust-modules.yml`

It will:
1. Install Rust toolchain
2. Run `cargo fmt`, `cargo clippy`, `cargo test`
3. Build all modules
4. Run integration tests

## Development Workflow

```bash
# 1. Make changes to Rust code
vim rust-modules/image-processor/src/lib.rs

# 2. Format code
cd rust-modules/image-processor
cargo fmt

# 3. Check for issues
cargo clippy

# 4. Run tests
cargo test

# 5. Build N-API module
pnpm build:debug

# 6. Test integration
node test.mjs

# 7. Use in API
cd ../../apps/api
# Update imports and test
pnpm test -- storage.service.spec.ts
```

## Next Steps

After successful build:

1. ✅ Read [../docs/RUST_QUICK_START.md](../docs/RUST_QUICK_START.md)
2. ✅ Integrate into StorageService (see integration guide below)
3. ✅ Deploy with feature flag
4. ✅ Monitor metrics

## Integration Example

```typescript
// apps/api/src/storage/storage.service.ts

// Add at top
import { ImageProcessor as RustImageProcessor } from '@web-tramhuong/image-processor';
import sharp from 'sharp';

// In StorageService class
private useRustProcessor = process.env.RUST_IMAGE_PROCESSOR === 'true';

async storeOptimizedImage(buffer: Buffer): Promise<{ url: string; path: string }> {
  let main: Buffer;

  if (this.useRustProcessor) {
    try {
      const processor = new RustImageProcessor(buffer);
      processor.resize(1600, 1600, { fit: 'inside', withoutEnlargement: true });
      main = await processor.toWebp({ quality: 82 });
      console.log('✅ Used Rust image processor');
    } catch (error) {
      console.warn('⚠️ Rust failed, using Sharp fallback:', error);
      main = await sharp(buffer)
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    }
  } else {
    // Existing Sharp implementation
    main = await sharp(buffer)
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  }

  // Rest of function...
}
```

## Environment Variables

```bash
# .env or deployment config
RUST_IMAGE_PROCESSOR=true   # Enable Rust processor
RUST_IMAGE_PROCESSOR=false  # Use Sharp (default)
```

## Support

- **Build issues**: Check [Troubleshooting](#troubleshooting) above
- **Performance**: See benchmarks in [image-processor/README.md](./image-processor/README.md)
- **API docs**: See [../docs/RUST_INTEGRATION_PLAN.md](../docs/RUST_INTEGRATION_PLAN.md)

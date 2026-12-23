# Rust Modules

High-performance Rust implementations for performance-critical operations.

## Modules

### 🖼️ image-processor
Image processing operations (resize, format conversion, optimization)
- **Replaces**: Sharp
- **Performance**: 2-5x faster
- **Status**: 🚧 Planned

### 📊 excel-processor
Excel file generation and parsing
- **Replaces**: ExcelJS
- **Performance**: 10-30x faster
- **Status**: 🚧 Planned

### 🔤 text-utils
Text processing utilities (slugify, normalization, price extraction)
- **Replaces**: Custom JS implementations
- **Performance**: 4-8x faster
- **Status**: 🚧 Planned

### 🎨 material-generator (BONUS)
Procedural 3D texture generation (wood, ceramic, powder)
- **Replaces**: JS procedural generation in bake-materials.cjs
- **Performance**: 10-20x faster build times
- **Status**: 🚧 Optional - for 3D optimization

## Quick Start

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install dependencies
pnpm install

# Build all modules
pnpm build

# Run tests
pnpm test
```

## Development

Each module follows the same structure:
```
module-name/
├── src/
│   ├── lib.rs         # Rust implementation
│   └── port.rs        # N-API bindings
├── index.ts           # TypeScript wrapper
├── Cargo.toml         # Rust config
├── package.json       # npm package
└── README.md
```

## Usage in Apps

```typescript
// apps/api/package.json
{
  "dependencies": {
    "@web-tramhuong/image-processor": "workspace:*",
    "@web-tramhuong/excel-processor": "workspace:*"
  }
}
```

```typescript
// In your code
import { ImageProcessor } from '@web-tramhuong/image-processor';

const processor = new ImageProcessor(buffer);
const output = await processor
  .resize(1600, 1600, { fit: 'inside' })
  .webp({ quality: 82 })
  .toBuffer();
```

## Contributing

See [RUST_INTEGRATION_PLAN.md](../docs/RUST_INTEGRATION_PLAN.md) for detailed migration strategy.

# 🚀 Hướng Dẫn Deploy Rust Modules Lên VPS

## 📋 Tổng Quan

Sau khi đã tích hợp Rust modules vào dự án, bạn cần:
1. ✅ **Sửa Dockerfile** để build Rust code
2. ✅ **Cài Rust trên VPS** (nếu build local)
3. ✅ **Thêm biến môi trường** để bật Rust
4. ✅ **Rebuild và redeploy** Docker images

---

## 🐳 1. SỬA DOCKERFILE (apps/api/Dockerfile)

### ❌ Dockerfile Hiện Tại
```dockerfile
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat
# ... không có Rust
```

### ✅ Dockerfile Mới (cần thêm Rust)

**Vấn đề:** Alpine Linux khó cài Rust, nên dùng Debian-based image.

**Giải pháp:** Có 2 cách:

---

### 🎯 Option 1: Build Rust trong Docker (KHUYÊN DÙNG)

**Ưu điểm:** Không cần cài Rust trên máy build, CI/CD tự động  
**Nhược điểm:** Build lần đầu chậm hơn (5-10 phút)

```dockerfile
# ====================
# Rust Build Stage
# ====================
FROM node:22-bullseye AS rust-builder

WORKDIR /app

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"

# Copy Rust modules only
COPY rust-modules ./rust-modules

# Build Rust modules in release mode
WORKDIR /app/rust-modules/image-processor
RUN cargo build --release

WORKDIR /app/rust-modules/excel-processor
RUN cargo build --release

# ====================
# Node.js Build Stage
# ====================
FROM node:22-bullseye AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY apps/api/package.json ./apps/api/

# Install dependencies (including Rust modules' Node deps)
RUN pnpm install --frozen-lockfile

# Copy Rust compiled .node files from rust-builder
COPY --from=rust-builder /app/rust-modules/image-processor/target/release/*.node \
    ./rust-modules/image-processor/
COPY --from=rust-builder /app/rust-modules/excel-processor/target/release/*.node \
    ./rust-modules/excel-processor/

# Copy Rust module package.json and index.js
COPY rust-modules/image-processor/package.json \
    rust-modules/image-processor/index.js \
    ./rust-modules/image-processor/
COPY rust-modules/excel-processor/package.json \
    rust-modules/excel-processor/index.js \
    ./rust-modules/excel-processor/

# Copy application code
COPY apps/api ./apps/api
COPY tsconfig.json ./

# Build NestJS application
WORKDIR /app/apps/api
RUN pnpm build

# ====================
# Production Stage
# ====================
FROM node:22-bullseye-slim AS runner

WORKDIR /app

# Install runtime dependencies for Rust modules
RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6 \
    libgcc-s1 \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# Copy package files
COPY apps/api/package.json apps/api/pnpm-lock.yaml ./
COPY package.json ./

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile && pnpm store prune

# Copy built application from builder
COPY --from=builder /app/apps/api/dist ./dist

# Copy Rust modules (.node binaries + package.json)
COPY --from=rust-builder /app/rust-modules/image-processor/target/release/*.node \
    ./rust-modules/image-processor/
COPY --from=builder /app/rust-modules/image-processor/package.json \
    ./rust-modules/image-processor/
COPY --from=builder /app/rust-modules/image-processor/index.js \
    ./rust-modules/image-processor/

COPY --from=rust-builder /app/rust-modules/excel-processor/target/release/*.node \
    ./rust-modules/excel-processor/
COPY --from=builder /app/rust-modules/excel-processor/package.json \
    ./rust-modules/excel-processor/
COPY --from=builder /app/rust-modules/excel-processor/index.js \
    ./rust-modules/excel-processor/

# Do not run as root
USER node

EXPOSE 4000

CMD ["node", "dist/main"]
```

---

### 🎯 Option 2: Pre-build Rust trên máy local (NHANH HƠN)

**Ưu điểm:** Docker build nhanh (không phải build Rust)  
**Nhược điểm:** Phải cài Rust trên máy build/VPS

#### Bước 1: Cài Rust trên VPS

```bash
# SSH vào VPS
ssh user@your-vps-ip

# Cài Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

# Verify
rustc --version  # Should show: rustc 1.83.0 (stable)
cargo --version  # Should show: cargo 1.83.0
```

#### Bước 2: Build Rust trước khi build Docker

```bash
# Trên máy local hoặc CI/CD
cd rust-modules/image-processor
cargo build --release

cd ../excel-processor
cargo build --release

# Giờ *.node files đã có trong target/release/
```

#### Bước 3: Dockerfile đơn giản hơn

```dockerfile
# Build Stage
FROM node:22-bullseye AS builder

RUN apt-get update && apt-get install -y --no-install-recommends libc6 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy pre-built Rust modules (.node files already built locally)
COPY rust-modules ./rust-modules

COPY . .
RUN pnpm build

# Production Stage
FROM node:22-bullseye-slim AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6 libgcc-s1 \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile && pnpm store prune

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/rust-modules ./rust-modules

USER node

EXPOSE 4000

CMD ["node", "dist/main"]
```

---

## ⚙️ 2. CẬP NHẬT BIẾN MÔI TRƯỜNG

Thêm vào file `.env` trên VPS:

```bash
# Rust Optimization Features
USE_RUST_IMAGE=true       # Bật Rust image processor (2.5-5x faster)
USE_RUST_EXCEL=true       # Bật Rust Excel processor (5-11x faster)
USE_RUST_TEXT=false       # Text vẫn dùng JavaScript (đã benchmark, JS nhanh hơn)

# Legacy variable (backward compatibility)
ENABLE_RUST_IMAGE_PROCESSOR=true
```

**Quan trọng:** Nếu set `USE_RUST_IMAGE=false`, hệ thống sẽ tự động fallback sang Sharp (JavaScript).

---

## 🔧 3. SỬA GITHUB ACTIONS (.github/workflows/deploy.yml)

Nếu dùng GitHub Actions để deploy, cần thêm Rust vào build pipeline:

```yaml
# .github/workflows/deploy.yml
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      # ✅ THÊM: Setup Rust
      - name: Setup Rust
        uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
          profile: minimal
          override: true

      # ✅ THÊM: Build Rust modules trước
      - name: Build Rust modules
        run: |
          cd rust-modules/image-processor && cargo build --release
          cd ../excel-processor && cargo build --release

      # Build Docker images (đã có Rust .node files)
      - name: Build Docker image
        run: docker build -t your-api-image -f apps/api/Dockerfile .

      # ... deploy steps
```

---

## 🚢 4. DEPLOY LÊN VPS

### Cách 1: GitHub Actions (Tự Động)

```bash
# Trên máy local
git add .
git commit -m "feat: add Rust modules to production Dockerfile"
git push origin main

# GitHub Actions sẽ tự động:
# 1. Build Rust modules
# 2. Build Docker image
# 3. Push to ghcr.io
# 4. Deploy to VPS
```

### Cách 2: Deploy Thủ Công

```bash
# SSH vào VPS
ssh user@your-vps-ip

cd ~/tramhuong-deploy

# Pull latest code
git pull origin main

# Build Rust modules (nếu chưa build)
cd rust-modules/image-processor && cargo build --release
cd ../excel-processor && cargo build --release
cd ../..

# Rebuild Docker images
docker compose -f docker-compose.prod.yml build api

# Restart services
docker compose --env-file deploy.env -f docker-compose.prod.yml up -d

# Check logs
docker compose -f docker-compose.prod.yml logs -f api
```

---

## ✅ 5. KIỂM TRA SAU KHI DEPLOY

### Bước 1: Kiểm tra Rust modules đã load

```bash
# SSH vào VPS
ssh user@your-vps-ip

# Check container logs
docker compose -f docker-compose.prod.yml logs api | grep -i rust

# Nếu thành công, sẽ thấy:
# [Nest] LOG [StorageService] ✅ Rust image processor loaded successfully
# [Nest] LOG [CatalogImportService] ✅ Rust Excel processor enabled
```

### Bước 2: Test API endpoint

```bash
# Test image upload
curl -X POST https://your-domain.com/api/storage/upload \
  -F "file=@test-image.jpg" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Check response time (should be faster)
```

### Bước 3: Monitor performance

```bash
# Check container resource usage
docker stats

# Check API response time
docker compose -f docker-compose.prod.yml logs api | grep "took"
```

---

## 🐛 6. TROUBLESHOOTING

### Lỗi 1: "Cannot find module '../../rust-modules/image-processor'"

**Nguyên nhân:** Dockerfile không copy Rust modules

**Sửa:**
```dockerfile
# Thêm vào Dockerfile
COPY --from=rust-builder /app/rust-modules ./rust-modules
```

### Lỗi 2: "dlopen failed: cannot open shared object file"

**Nguyên nhân:** Thiếu runtime dependencies

**Sửa:**
```dockerfile
# Thêm vào production stage
RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6 libgcc-s1 \
    && rm -rf /var/lib/apt/lists/*
```

### Lỗi 3: "Build took 15 minutes, too slow"

**Nguyên nhân:** Docker build Rust mỗi lần

**Sửa:** Thêm cache layer
```dockerfile
# Cache Cargo dependencies
FROM rust:1.83-bullseye AS rust-cache
WORKDIR /app
COPY rust-modules/Cargo.toml rust-modules/Cargo.lock ./
RUN cargo fetch
```

### Lỗi 4: "Alpine x64 binary refuses CPUs without x86-64-v2"

**Nguyên nhân:** VPS CPU cũ không support x86-64-v2

**Sửa:** Dùng `bullseye` thay vì `alpine`
```dockerfile
FROM node:22-bullseye-slim  # ✅ Not alpine
```

---

## 📊 7. SO SÁNH IMAGE SIZE

```
❌ Alpine (không build được Rust):     ~200MB
✅ Bullseye-slim (có Rust):            ~350MB
✅ Bullseye-slim (multi-stage):        ~280MB

Trade-off: +80MB image size, nhưng API nhanh 3-11x
```

---

## 🎯 8. KHUYẾN NGHỊ

### Development/Staging:
✅ Dùng **Option 2** (pre-build local) → build nhanh  
✅ Set `USE_RUST_IMAGE=false` để test fallback

### Production:
✅ Dùng **Option 1** (build trong Docker) → consistent  
✅ Set `USE_RUST_IMAGE=true` để có performance tốt nhất  
✅ Thêm cache layer để giảm build time

---

## 📝 9. CHECKLIST DEPLOY

- [ ] Sửa `apps/api/Dockerfile` (thêm Rust build stage)
- [ ] Update `.github/workflows/deploy.yml` (thêm Rust toolchain)
- [ ] Thêm `USE_RUST_IMAGE=true` vào VPS `.env`
- [ ] Test build local: `docker build -f apps/api/Dockerfile .`
- [ ] Push to GitHub → trigger CI/CD
- [ ] SSH vào VPS, check logs
- [ ] Test API endpoints
- [ ] Monitor performance dashboard

---

## 🚀 TÓM TẮT

**Trước khi có Rust:**
```bash
# Dockerfile đơn giản
FROM node:22-alpine
# ... chỉ build JavaScript
```

**Sau khi có Rust:**
```bash
# Dockerfile phức tạp hơn, nhưng API nhanh hơn
FROM rust:1.83 AS rust-builder  # Build Rust
FROM node:22-bullseye AS builder  # Build Node.js
FROM node:22-bullseye-slim AS runner  # Production
```

**Kết quả:**
- ✅ Image tăng ~80MB
- ✅ API nhanh 3-11x
- ✅ Chi phí server KHÔNG tăng
- ✅ Fallback tự động nếu Rust lỗi

---

Có cần tôi tạo file Dockerfile mới hoàn chỉnh cho bạn không?

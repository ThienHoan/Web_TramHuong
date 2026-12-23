# ⚡ Quick Start: Deploy Rust lên VPS

## 🎯 TL;DR - Làm gì trên VPS?

### Option 1: Tự Động (GitHub Actions) - KHUYÊN DÙNG ✅

```bash
# Trên máy local
git add .
git commit -m "feat: enable Rust optimization on production"
git push origin main

# GitHub Actions sẽ tự động:
# ✅ Build Rust modules trong Docker
# ✅ Push image lên ghcr.io
# ✅ Deploy lên VPS
# ✅ Check health và logs
```

**Yêu cầu:**
- File `.github/workflows/deploy-rust.yml` đã có
- GitHub Secrets đã config: `VPS_HOST`, `VPS_USER`, `VPS_KEY`, `ENV_FILE`
- Không cần cài gì trên VPS cả!

---

### Option 2: Thủ Công (SSH vào VPS)

```bash
# 1. SSH vào VPS
ssh user@your-vps-ip

# 2. Pull code mới nhất
cd ~/tramhuong-deploy
git pull origin main

# 3. Build Docker image với Rust
docker build -t tramhuong-api:rust -f apps/api/Dockerfile.rust .

# 4. Update docker-compose để dùng image mới
# Sửa docker-compose.prod.yml:
#   api:
#     image: tramhuong-api:rust  # Thay vì ghcr.io/...

# 5. Thêm biến môi trường
cat >> .env << 'EOF'
USE_RUST_IMAGE=true
USE_RUST_EXCEL=true
USE_RUST_TEXT=false
EOF

# 6. Restart services
docker compose -f docker-compose.prod.yml up -d api

# 7. Check logs
docker compose -f docker-compose.prod.yml logs -f api | grep -i rust
```

---

## 🔍 Kiểm Tra Rust Đã Hoạt Động

### 1. Check Logs

```bash
# SSH vào VPS
ssh user@your-vps-ip
cd ~/tramhuong-deploy

# Xem logs API
docker compose -f docker-compose.prod.yml logs api | grep -i rust

# ✅ Thành công sẽ thấy:
# [Nest] LOG [StorageService] ✅ Rust image processor loaded successfully
# [Nest] LOG [CatalogImportService] ✅ Rust Excel processor enabled

# ❌ Nếu lỗi sẽ thấy:
# [Nest] WARN [StorageService] ⚠️  Rust image processor failed, using Sharp
# Error: Cannot find module '../../rust-modules/image-processor'
```

### 2. Test API Performance

```bash
# Test image upload (should be faster)
time curl -X POST https://your-domain.com/api/storage/upload \
  -F "file=@test-image.jpg" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Trước Rust: ~2-3 seconds
# Sau Rust:   ~0.5-1 second (3-5x faster)
```

### 3. Monitor Resource Usage

```bash
# Check container stats
docker stats --no-stream

# Rust version:
# - CPU: Thấp hơn 20-40%
# - Memory: Tương đương hoặc thấp hơn 10%
# - Response time: Nhanh hơn 3-11x
```

---

## ⚙️ Biến Môi Trường Quan Trọng

Thêm vào file `.env` trên VPS:

```bash
# === Rust Optimization ===
USE_RUST_IMAGE=true       # Image processing: 2.5-5x faster ✅
USE_RUST_EXCEL=true       # Excel import: 5-11x faster ✅
USE_RUST_TEXT=false       # Text utils: JavaScript nhanh hơn ✅

# Legacy compatibility (optional)
ENABLE_RUST_IMAGE_PROCESSOR=true
```

**Chú ý:**
- `true` = dùng Rust (nhanh hơn)
- `false` = dùng JavaScript (fallback tự động)
- Nếu Rust lỗi → tự động fallback sang JS, không crash

---

## 🐛 Troubleshooting Nhanh

### Lỗi: "Cannot find module rust-modules"

```bash
# Check Rust modules có trong container không
docker compose -f docker-compose.prod.yml exec api ls -la /app/rust-modules/

# Nếu không có → Dockerfile chưa copy đúng
# Fix: Dùng Dockerfile.rust thay vì Dockerfile cũ
```

### Lỗi: "dlopen failed: libc6 not found"

```bash
# Check container có libc6 không
docker compose -f docker-compose.prod.yml exec api ldd /app/rust-modules/image-processor/*.node

# Nếu "not found" → Dockerfile thiếu runtime deps
# Fix: Dockerfile.rust đã có sẵn apt-get install libc6 libgcc-s1
```

### Lỗi: "Build took too long (>15 minutes)"

```bash
# Nguyên nhân: Docker build Rust mỗi lần, không cache
# Fix 1: Dùng GitHub Actions cache (đã có trong deploy-rust.yml)
# Fix 2: Pre-build Rust trước:
cd rust-modules/image-processor && cargo build --release
cd ../excel-processor && cargo build --release
# Rồi mới docker build
```

---

## 📊 So Sánh Performance

| Metric | JavaScript | Rust | Improvement |
|--------|-----------|------|-------------|
| **Image Processing** | 2.5s | 0.5-1s | 2.5-5x faster |
| **Excel Import (1000 rows)** | 11s | 1-2s | 5-11x faster |
| **Text Processing** | 0.5ms | N/A | JS faster (không dùng Rust) |
| **API Response Time** | 3s | 0.8s | 3.7x faster |
| **CPU Usage** | 100% | 60-80% | 20-40% lower |

---

## 🎯 Checklist Deploy

### Trước Khi Deploy:

- [ ] Đã test Rust modules trên local: `cd rust-modules && cargo test`
- [ ] Đã test Docker build local: `docker build -f apps/api/Dockerfile.rust .`
- [ ] Đã backup database (nếu có migration mới)
- [ ] Đã thông báo users về maintenance window (nếu cần)

### Trong Lúc Deploy:

- [ ] Monitor logs realtime: `docker logs -f tramhuong-api`
- [ ] Check health endpoint: `curl https://your-domain.com/api/health`
- [ ] Verify Rust loaded: `grep -i "rust.*loaded" logs.txt`

### Sau Khi Deploy:

- [ ] Test image upload endpoint
- [ ] Test Excel import (admin dashboard)
- [ ] Monitor error rate (Sentry dashboard)
- [ ] Check response time (APM/logs)
- [ ] Verify CPU/Memory usage stable

---

## 🚨 Rollback Nếu Có Lỗi

### Rollback Nhanh (5 phút):

```bash
# SSH vào VPS
ssh user@your-vps-ip
cd ~/tramhuong-deploy

# Option 1: Tắt Rust, dùng JavaScript
cat >> .env << 'EOF'
USE_RUST_IMAGE=false
USE_RUST_EXCEL=false
EOF

docker compose -f docker-compose.prod.yml restart api

# Option 2: Deploy lại version cũ (không có Rust)
# Edit deploy.env: TAG=<previous-commit-sha>
docker compose --env-file deploy.env -f docker-compose.prod.yml pull api
docker compose --env-file deploy.env -f docker-compose.prod.yml up -d api
```

### Rollback Từ GitHub (10 phút):

```bash
# Trên máy local
git revert HEAD
git push origin main

# GitHub Actions sẽ tự deploy version cũ
```

---

## 📞 Support

Nếu gặp vấn đề:

1. **Check logs trước:** `docker logs tramhuong-api | grep -i error`
2. **Test với JavaScript:** Set `USE_RUST_IMAGE=false` trong `.env`
3. **Verify Dockerfile:** Dùng `Dockerfile.rust`, không phải `Dockerfile` cũ
4. **Check GitHub Actions:** Xem build logs để tìm lỗi

---

## ✅ Tóm Tắt

**Cách NHANH NHẤT (GitHub Actions):**
```bash
git push origin main  # Xong!
```

**Cách MANUAL (nếu không dùng CI/CD):**
```bash
ssh user@vps
cd ~/tramhuong-deploy
git pull
docker build -f apps/api/Dockerfile.rust -t tramhuong-api:rust .
echo "USE_RUST_IMAGE=true" >> .env
docker compose up -d api
```

**Kiểm tra thành công:**
```bash
docker logs tramhuong-api | grep "Rust.*loaded"
# ✅ Rust image processor loaded successfully
```

**Nếu lỗi:**
```bash
echo "USE_RUST_IMAGE=false" >> .env
docker compose restart api
```

Xong! 🎉

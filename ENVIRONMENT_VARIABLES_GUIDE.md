# ⚙️ Environment Variables Guide - Rust Optimization

## 🎯 Biến Môi Trường Cần Thêm

Sau khi deploy Rust modules, bạn cần thêm 3 biến môi trường sau vào file `.env`:

---

## 📝 Biến Môi Trường

### 1. USE_RUST_IMAGE (Image Processing)

**Chức năng:** Bật/tắt Rust image processor

**Giá trị:**
- `true` = Dùng Rust (nhanh 2.5-5x) ✅
- `false` = Dùng Sharp (JavaScript, fallback)

**Nơi dùng:** `apps/api/src/storage/storage.service.ts`

**Backward compatibility:**
- Tên cũ: `ENABLE_RUST_IMAGE_PROCESSOR` (vẫn hoạt động)
- Tên mới: `USE_RUST_IMAGE` (khuyên dùng)

**Thêm vào `.env`:**
```bash
USE_RUST_IMAGE=true
```

---

### 2. USE_RUST_EXCEL (Excel Processing)

**Chức năng:** Bật/tắt Rust Excel processor

**Giá trị:**
- `true` = Dùng Rust (nhanh 5-11x) ✅
- `false` = Dùng ExcelJS (JavaScript, fallback)

**Nơi dùng:** `apps/api/src/admin/catalog-import-format.ts`

**Thêm vào `.env`:**
```bash
USE_RUST_EXCEL=true
```

---

### 3. USE_RUST_TEXT (Text Processing) - KHÔNG KHUYÊN DÙNG

**Chức năng:** Bật/tắt Rust text processor

**Giá trị:**
- `true` = Dùng Rust (CHẬM HƠN JavaScript)
- `false` = Dùng JavaScript (NHANH HƠN) ✅

**Nơi dùng:** Chưa tích hợp (vì JS nhanh hơn)

**Khuyến nghị:** `false` hoặc không thêm biến này

**Thêm vào `.env` (optional):**
```bash
USE_RUST_TEXT=false
```

---

## 🖥️ Nơi Cần Sửa File .env

### Production (VPS)

```bash
# 1. SSH vào VPS
ssh user@your-vps-ip

# 2. Đi tới thư mục deploy
cd ~/tramhuong-deploy

# 3. Backup .env hiện tại
cp .env .env.backup

# 4. Thêm biến Rust vào .env
cat >> .env << 'EOF'

# === Rust Optimization Features ===
# Image processing: 2.5-5x faster
USE_RUST_IMAGE=true

# Excel import: 5-11x faster
USE_RUST_EXCEL=true

# Text processing: JavaScript is faster, don't use Rust
USE_RUST_TEXT=false

# Backward compatibility (optional, USE_RUST_IMAGE takes precedence)
ENABLE_RUST_IMAGE_PROCESSOR=true
EOF

# 5. Verify
grep "USE_RUST" .env

# Should show:
# USE_RUST_IMAGE=true
# USE_RUST_EXCEL=true
# USE_RUST_TEXT=false

# 6. Restart API để load .env mới
docker compose -f docker-compose.prod.yml restart api

# 7. Check logs để verify Rust loaded
docker compose -f docker-compose.prod.yml logs api | grep -i rust

# ✅ Thành công sẽ thấy:
# [Nest] LOG [StorageService] 🦀 Rust image processor enabled
# [Nest] LOG [CatalogImportService] ✅ Rust Excel processor enabled
```

---

### Development (Local)

```bash
# File: apps/api/.env
# Thêm vào cuối file

# === Rust Optimization Features ===
USE_RUST_IMAGE=true
USE_RUST_EXCEL=true
USE_RUST_TEXT=false
```

Sau đó restart dev server:
```bash
# Stop current dev server (Ctrl+C)
pnpm dev:api
```

---

### Staging (Nếu có)

```bash
# File: apps/api/.env.staging
USE_RUST_IMAGE=true
USE_RUST_EXCEL=true
USE_RUST_TEXT=false
```

---

## 🔍 Kiểm Tra Biến Đã Hoạt Động

### Cách 1: Check Logs

```bash
# Production (VPS)
docker compose -f docker-compose.prod.yml logs api | grep -i rust

# Local
# Xem terminal logs khi start dev server
```

**Expected output:**
```
[Nest] LOG [StorageService] 🦀 Rust image processor enabled
```

**Nếu thấy:**
```
[Nest] LOG [StorageService] 📦 Using Sharp image processor (default)
```
→ Nghĩa là `USE_RUST_IMAGE` chưa được set hoặc = `false`

---

### Cách 2: Test API

```bash
# Test image upload
curl -X POST https://your-domain.com/api/storage/upload \
  -F "file=@test-image.jpg" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Check response time
# - Nếu dùng Rust: ~500ms - 1s
# - Nếu dùng Sharp: ~2-3s
```

---

### Cách 3: Check Environment Inside Container

```bash
# Production (VPS)
docker compose -f docker-compose.prod.yml exec api printenv | grep USE_RUST

# Should show:
# USE_RUST_IMAGE=true
# USE_RUST_EXCEL=true
# USE_RUST_TEXT=false
```

---

## 📊 So Sánh 2 Cách Đặt Tên

### Tên CŨ (Legacy)
```bash
ENABLE_RUST_IMAGE_PROCESSOR=true
```
- ✅ Vẫn hoạt động (backward compatible)
- ❌ Không nhất quán với Excel processor
- ❌ Tên dài hơn

### Tên MỚI (Recommended)
```bash
USE_RUST_IMAGE=true
USE_RUST_EXCEL=true
USE_RUST_TEXT=false
```
- ✅ Nhất quán, dễ nhớ
- ✅ Ngắn gọn hơn
- ✅ Theo pattern USE_RUST_*

**Khuyến nghị:** Dùng tên mới cho deployment mới

---

## 🔄 Priority Khi Có Cả 2 Tên

Nếu `.env` có cả 2 biến:

```bash
ENABLE_RUST_IMAGE_PROCESSOR=false
USE_RUST_IMAGE=true
```

**Priority:** `USE_RUST_IMAGE` (tên mới) được ưu tiên

Code logic:
```typescript
const oldFlag = process.env.ENABLE_RUST_IMAGE_PROCESSOR;
const newFlag = process.env.USE_RUST_IMAGE;
const useRust = (newFlag || oldFlag) === 'true';
```

→ Kết quả: `useRust = true` (theo USE_RUST_IMAGE)

---

## 🚨 Troubleshooting

### Lỗi 1: Rust không load dù set USE_RUST_IMAGE=true

**Check 1:** Verify .env file có biến
```bash
cat .env | grep USE_RUST_IMAGE
```

**Check 2:** Restart container sau khi sửa .env
```bash
docker compose restart api
```

**Check 3:** Check logs có error
```bash
docker logs api | grep -i "error\|rust"
```

**Check 4:** Verify Rust modules có trong container
```bash
docker exec api ls -la /app/rust-modules/
```

---

### Lỗi 2: Container restart loop sau khi thêm biến

**Nguyên nhân:** Rust modules không có trong Docker image

**Fix:** Deploy lại với Dockerfile.rust
```bash
# Rebuild với Rust
docker build -f apps/api/Dockerfile.rust -t tramhuong-api:rust .
docker compose up -d api
```

---

### Lỗi 3: Biến không có effect (vẫn dùng Sharp)

**Check 1:** Verify biến trong container
```bash
docker exec api printenv | grep RUST
```

**Check 2:** Check env_file trong docker-compose.yml
```yaml
services:
  api:
    env_file:
      - .env  # ← Phải có dòng này
```

**Check 3:** Restart container
```bash
docker compose restart api
```

---

## 📋 Complete .env Template

Đây là template đầy đủ cho production `.env`:

```bash
# Application
PORT=4000
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# JWT
JWT_SECRET=your-secret-key

# === Rust Optimization Features ===
# Recommended: Use new consistent naming
USE_RUST_IMAGE=true       # Image: 2.5-5x faster
USE_RUST_EXCEL=true       # Excel: 5-11x faster
USE_RUST_TEXT=false       # Text: JS is faster

# Backward compatibility (optional)
ENABLE_RUST_IMAGE_PROCESSOR=true

# ... other variables ...
```

---

## 🎯 Quick Reference

| Variable | Value | Effect | File Location |
|----------|-------|--------|---------------|
| `USE_RUST_IMAGE` | `true` | Dùng Rust image processor | `~/tramhuong-deploy/.env` |
| `USE_RUST_EXCEL` | `true` | Dùng Rust Excel processor | `~/tramhuong-deploy/.env` |
| `USE_RUST_TEXT` | `false` | Không dùng Rust text | `~/tramhuong-deploy/.env` |

**After changing:** `docker compose restart api`

**Verify:** `docker logs api | grep -i rust`

---

## ✅ Summary

**Cần làm:**
1. SSH vào VPS
2. Edit file `~/tramhuong-deploy/.env`
3. Thêm 3 dòng:
   ```
   USE_RUST_IMAGE=true
   USE_RUST_EXCEL=true
   USE_RUST_TEXT=false
   ```
4. Restart: `docker compose restart api`
5. Check logs: `docker logs api | grep rust`

**Thời gian:** 2 phút

**Kết quả:** API nhanh 3-11x ⚡

---

Có thắc mắc gì không? 😊

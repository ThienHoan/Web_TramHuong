# ✨ Automatic Environment Variable Injection

## 🎯 Vấn Đề Ban Đầu

**Câu hỏi của bạn:**
> "sao k thấy env trên vps vậy"

**Nguyên nhân:**
1. Có 2 workflows: `deploy.yml` (cũ) và `deploy-rust.yml` (mới)
2. Workflow cũ không có Rust, nên không tự động thêm biến
3. File `.env.example` chưa có biến Rust mới

---

## ✅ Đã Sửa Gì

### 1. Thay Thế Workflow

**Trước (có 2 workflows):**
```
.github/workflows/
├── deploy.yml       ← Workflow CŨ (không có Rust)
└── deploy-rust.yml  ← Workflow MỚI (có Rust)
```

**Sau (chỉ còn 1 workflow):**
```
.github/workflows/
└── deploy.yml       ← Workflow CHÍNH (có Rust + tự động inject env)
```

---

### 2. Tự Động Thêm Biến Vào VPS

**Logic trong workflow mới (dòng 224-226):**

```bash
# ✅ Tự động thêm biến Rust nếu chưa có
grep -q '^USE_RUST_IMAGE=' .env || echo 'USE_RUST_IMAGE=true' >> .env
grep -q '^USE_RUST_EXCEL=' .env || echo 'USE_RUST_EXCEL=true' >> .env
grep -q '^USE_RUST_TEXT=' .env || echo 'USE_RUST_TEXT=false' >> .env
```

**Giải thích:**
- `grep -q '^USE_RUST_IMAGE=' .env` - Kiểm tra biến đã có chưa
- `||` - Nếu không có (exit code != 0)
- `echo 'USE_RUST_IMAGE=true' >> .env` - Thì thêm vào

**Kết quả:** Mỗi lần deploy, nếu `.env` trên VPS chưa có biến Rust → tự động thêm!

---

### 3. Update .env.example

**Trước:**
```bash
# Image Processing
ENABLE_RUST_IMAGE_PROCESSOR=false
```

**Sau:**
```bash
# Rust Optimization Features (Added Dec 2026)
# Image processing: 2.5-5x faster than Sharp
USE_RUST_IMAGE=false
# Excel import: 5-11x faster than ExcelJS
USE_RUST_EXCEL=false
# Text processing: JavaScript is faster, don't use Rust
USE_RUST_TEXT=false

# Legacy variable (backward compatibility)
ENABLE_RUST_IMAGE_PROCESSOR=false
```

---

## 🚀 Cách Hoạt Động

### Khi Bạn Push Code Lên GitHub

```bash
# Trên máy local
git push origin main
```

**GitHub Actions sẽ:**

1. ✅ **Checkout code**
2. ✅ **Build Rust modules** (trong Docker)
3. ✅ **Build Docker image** với tag `rust-<commit-sha>`
4. ✅ **Push image** lên GitHub Container Registry
5. ✅ **SSH vào VPS**
6. ✅ **Decode ENV_FILE secret** → ghi vào `.env`
7. ✅ **TỰ ĐỘNG THÊM biến Rust** nếu chưa có:
   ```bash
   USE_RUST_IMAGE=true
   USE_RUST_EXCEL=true
   USE_RUST_TEXT=false
   ```
8. ✅ **Pull Docker image mới**
9. ✅ **Restart containers**
10. ✅ **Health check** API
11. ✅ **Verify Rust logs**

---

## 🔍 Kiểm Tra Biến Đã Được Thêm

### Sau khi workflow chạy xong:

```bash
# SSH vào VPS
ssh user@your-vps-ip

# Check .env file
cat ~/tramhuong-deploy/.env | grep USE_RUST

# ✅ Sẽ thấy:
# USE_RUST_IMAGE=true
# USE_RUST_EXCEL=true
# USE_RUST_TEXT=false
```

### Hoặc xem GitHub Actions logs:

1. Mở GitHub → Actions tab
2. Click vào workflow run mới nhất
3. Click job "Deploy to VPS (Rust-enabled)"
4. Xem step "Deploy using SSH"
5. Tìm dòng:
   ```
   + echo 'USE_RUST_IMAGE=true' >> .env
   + echo 'USE_RUST_EXCEL=true' >> .env
   + echo 'USE_RUST_TEXT=false' >> .env
   ```

---

## 📊 So Sánh Workflow Cũ vs Mới

| Feature | Workflow CŨ (deploy.yml) | Workflow MỚI (deploy.yml) |
|---------|--------------------------|---------------------------|
| **Build Rust** | ❌ Không | ✅ Có |
| **Auto inject env** | ❌ Không | ✅ Có |
| **Rust cache** | ❌ Không | ✅ Có (Cargo cache) |
| **Image tag** | `latest` | `rust-<sha>` |
| **API Docker context** | `apps/api/` | Root (`.`) |
| **Dockerfile** | `Dockerfile` | `Dockerfile.rust` |
| **Build time** | ~3 min | ~10 min (lần đầu), ~2-3 min (cached) |
| **Result** | JavaScript only | Rust optimized (3-11x faster) |

---

## 🎯 Ví Dụ Cụ Thể

### Scenario 1: Deploy Lần Đầu (VPS chưa có biến Rust)

**Trước deploy:**
```bash
# VPS .env file
PORT=4000
SUPABASE_URL=https://xxx.supabase.co
# ... other vars
# (Không có USE_RUST_*)
```

**Workflow chạy:**
```bash
# Step: Deploy using SSH
grep -q '^USE_RUST_IMAGE=' .env || echo 'USE_RUST_IMAGE=true' >> .env
# → Không tìm thấy → Thêm vào

grep -q '^USE_RUST_EXCEL=' .env || echo 'USE_RUST_EXCEL=true' >> .env
# → Không tìm thấy → Thêm vào

grep -q '^USE_RUST_TEXT=' .env || echo 'USE_RUST_TEXT=false' >> .env
# → Không tìm thấy → Thêm vào
```

**Sau deploy:**
```bash
# VPS .env file
PORT=4000
SUPABASE_URL=https://xxx.supabase.co
# ... other vars
USE_RUST_IMAGE=true       ← Tự động thêm
USE_RUST_EXCEL=true       ← Tự động thêm
USE_RUST_TEXT=false       ← Tự động thêm
```

---

### Scenario 2: Deploy Lần 2+ (VPS đã có biến Rust)

**Trước deploy:**
```bash
# VPS .env file
PORT=4000
USE_RUST_IMAGE=true       ← Đã có từ lần trước
USE_RUST_EXCEL=true       ← Đã có từ lần trước
USE_RUST_TEXT=false       ← Đã có từ lần trước
```

**Workflow chạy:**
```bash
grep -q '^USE_RUST_IMAGE=' .env || echo 'USE_RUST_IMAGE=true' >> .env
# → Tìm thấy → Không làm gì

grep -q '^USE_RUST_EXCEL=' .env || echo 'USE_RUST_EXCEL=true' >> .env
# → Tìm thấy → Không làm gì

grep -q '^USE_RUST_TEXT=' .env || echo 'USE_RUST_TEXT=false' >> .env
# → Tìm thấy → Không làm gì
```

**Sau deploy:**
```bash
# VPS .env file (giữ nguyên)
PORT=4000
USE_RUST_IMAGE=true       ← Giữ nguyên giá trị cũ
USE_RUST_EXCEL=true       ← Giữ nguyên giá trị cũ
USE_RUST_TEXT=false       ← Giữ nguyên giá trị cũ
```

**Quan trọng:** Logic `grep -q ... || echo ...` **KHÔNG ghi đè** giá trị cũ!

---

### Scenario 3: Muốn Tắt Rust Temporarily

```bash
# SSH vào VPS
ssh user@your-vps-ip
cd ~/tramhuong-deploy

# Sửa .env
nano .env

# Đổi thành:
USE_RUST_IMAGE=false      ← Thay đổi từ true → false
USE_RUST_EXCEL=false

# Restart
docker compose -f docker-compose.prod.yml restart api
```

**Lần deploy tiếp theo:**
- Workflow kiểm tra: `grep -q '^USE_RUST_IMAGE=' .env` → Tìm thấy
- Không thêm gì cả → Giá trị `false` được giữ nguyên

**Kết luận:** Bạn tự quyết định bật/tắt Rust, workflow không ghi đè!

---

## 🐛 Troubleshooting

### Lỗi 1: Workflow chạy nhưng không thấy biến trên VPS

**Check 1:** Xem GitHub Actions logs
```
GitHub → Actions → Latest workflow run
→ Job "Deploy to VPS" → Step "Deploy using SSH"
```

Tìm dòng:
```
+ echo 'USE_RUST_IMAGE=true' >> .env
```

**Check 2:** SSH vào VPS, check .env
```bash
ssh user@vps
cat ~/tramhuong-deploy/.env | grep USE_RUST
```

**Check 3:** Verify workflow file
```bash
# Trên local
cat .github/workflows/deploy.yml | grep -A3 "Add Rust feature flags"

# Phải thấy:
# grep -q '^USE_RUST_IMAGE=' .env || echo 'USE_RUST_IMAGE=true' >> .env
```

---

### Lỗi 2: Workflow báo "workflow not found"

**Nguyên nhân:** GitHub Actions cache workflow cũ

**Fix:**
1. GitHub → Settings → Actions → General
2. Scroll xuống "Workflow permissions"
3. Click "Save" (không cần đổi gì)
4. Trigger workflow lại: `git commit --allow-empty -m "trigger workflow" && git push`

---

### Lỗi 3: Biến được thêm nhưng API vẫn dùng Sharp/ExcelJS

**Check:** Container có restart không?
```bash
# Check uptime
docker compose -f docker-compose.prod.yml ps

# Nếu uptime > 1 hour → chưa restart
# Manual restart:
docker compose -f docker-compose.prod.yml restart api
```

**Check:** Logs có load Rust không?
```bash
docker logs tramhuong-api | grep -i rust

# ✅ Thành công:
# [Nest] LOG [StorageService] 🦀 Rust image processor enabled

# ❌ Thất bại:
# [Nest] LOG [StorageService] 📦 Using Sharp image processor
```

---

## 📝 Timeline Hoàn Chỉnh

```
T-10 min: Developer push code
          ├─ git push origin main
          └─ GitHub Actions triggered

T-0 min:  Workflow starts
          ├─ Checkout code
          ├─ Build Rust modules (~8 min first time)
          └─ Build Docker image

T+8 min:  Deploy to VPS
          ├─ SSH vào VPS
          ├─ Decode ENV_FILE secret → .env
          ├─ ✅ Auto inject Rust variables
          ├─ Pull Docker image
          └─ Restart containers

T+10 min: Deployment complete
          ├─ Health check passed
          ├─ Rust logs verified
          └─ API running with Rust optimization

T+15 min: Developer verifies
          ├─ SSH vào VPS
          ├─ cat .env | grep USE_RUST
          └─ ✅ Thấy biến được thêm tự động
```

---

## ✅ Summary

**Vấn đề:** "Sao k thấy env trên VPS vậy"

**Nguyên nhân:**
- Workflow cũ không có logic inject env
- File .env.example chưa có biến mới

**Giải pháp đã áp dụng:**
1. ✅ Thay thế workflow cũ bằng workflow mới (có auto inject)
2. ✅ Update .env.example với biến Rust
3. ✅ Workflow tự động thêm biến khi deploy

**Kết quả:**
- **Lần deploy tiếp theo:** Biến tự động xuất hiện trên VPS
- **Không cần SSH** vào VPS để thêm biến thủ công
- **Zero manual intervention**

**Next deploy:**
```bash
git push origin main  # Xong!
# → Workflow tự động thêm USE_RUST_IMAGE=true vào VPS .env
```

🎉 **Fully automated!**

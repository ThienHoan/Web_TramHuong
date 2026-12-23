# ✅ VPS Deployment Checklist - Rust Optimization

## 📋 Checklist Đầy Đủ

### Phase 1: Chuẩn Bị (10 phút)

#### 1.1 Kiểm Tra Files Cần Thiết

- [ ] `apps/api/Dockerfile.rust` - Dockerfile mới có Rust build
- [ ] `.github/workflows/deploy-rust.yml` - GitHub Actions workflow
- [ ] `docker-compose.prod.yml` - Updated với API_TAG support
- [ ] `VPS_RUST_DEPLOYMENT_GUIDE.md` - Tài liệu chi tiết
- [ ] `VPS_RUST_QUICK_START.md` - Hướng dẫn nhanh

#### 1.2 Test Local (Quan trọng!)

```bash
# Test Rust modules
cd rust-modules
cargo test --all-features

# Test Docker build
cd ..
docker build -f apps/api/Dockerfile.rust -t tramhuong-api:rust-test .

# Test container locally
docker run -p 4000:4000 --env-file apps/api/.env tramhuong-api:rust-test

# Test API endpoint
curl http://localhost:4000/api/health
```

**Kết quả mong đợi:**
- ✅ All Rust tests pass
- ✅ Docker build thành công (3-10 phút)
- ✅ Container start không lỗi
- ✅ Health endpoint trả về 200 OK

---

### Phase 2: Cấu Hình VPS (5 phút)

#### 2.1 Kiểm Tra VPS Resources

```bash
# SSH vào VPS
ssh user@your-vps-ip

# Check disk space (cần thêm ~300MB cho Rust image)
df -h

# Check memory (Rust cần ít nhất 512MB free khi build)
free -h

# Check Docker version (cần >=20.10)
docker --version
```

**Yêu cầu tối thiểu:**
- Disk: 2GB free
- RAM: 1GB (nếu build trên VPS), 512MB (nếu dùng GitHub Actions)
- Docker: 20.10+

#### 2.2 Update Environment Variables

```bash
# Trên VPS
cd ~/tramhuong-deploy

# Backup .env hiện tại
cp .env .env.backup

# Thêm Rust flags
cat >> .env << 'EOF'

# === Rust Optimization (Added on YYYY-MM-DD) ===
USE_RUST_IMAGE=true       # Image: 2.5-5x faster
USE_RUST_EXCEL=true       # Excel: 5-11x faster
USE_RUST_TEXT=false       # Text: JS nhanh hơn

# Legacy compatibility
ENABLE_RUST_IMAGE_PROCESSOR=true
EOF

# Verify
grep "USE_RUST" .env
```

---

### Phase 3: Deploy (Tự Động - GitHub Actions)

#### 3.1 Trigger GitHub Actions

```bash
# Trên máy local
git add .
git commit -m "feat: enable Rust optimization on production

- Add Dockerfile.rust with Rust build stages
- Add deploy-rust.yml workflow
- Update docker-compose.prod.yml for API_TAG support
- Add VPS deployment documentation

Performance improvements:
- Image processing: 2.5-5x faster
- Excel import: 5-11x faster
- API response time: 3-11x faster"

git push origin main
```

#### 3.2 Monitor GitHub Actions

- [ ] Mở GitHub → Actions tab
- [ ] Xem workflow "Build and Deploy to VPS (with Rust)"
- [ ] Check job "Build" - Rust build (~10 phút lần đầu)
- [ ] Check job "Deploy" - Deploy to VPS (~2 phút)

**Logs cần kiểm tra:**
```
✅ Setup Rust - DONE
✅ Cache cargo - HIT (nếu có cache)
✅ Build and push API image - DONE
✅ Deploy to VPS - DONE
✅ API is up (version rust-xxx)
✅ Checking Rust modules status - DONE
```

---

### Phase 4: Verify Deployment (5 phút)

#### 4.1 Check Container Status

```bash
# SSH vào VPS
ssh user@your-vps-ip
cd ~/tramhuong-deploy

# Check containers running
docker compose -f docker-compose.prod.yml ps

# Expected output:
# NAME       STATUS        PORTS
# api        Up X minutes  4000/tcp
# web        Up X minutes  3000/tcp
# caddy      Up X minutes  80/tcp, 443/tcp
```

#### 4.2 Check Logs for Rust

```bash
# Check Rust modules loaded
docker compose -f docker-compose.prod.yml logs api | grep -i rust

# ✅ Success logs:
# [Nest] LOG [StorageService] ✅ Rust image processor loaded successfully
# [Nest] LOG [CatalogImportService] ✅ Rust Excel processor enabled

# ❌ Failure logs (sẽ auto fallback):
# [Nest] WARN [StorageService] ⚠️  Rust image processor failed, using Sharp fallback
```

**Decision:**
- Thấy ✅ → Tiếp tục Phase 5
- Thấy ❌ → Đi tới Troubleshooting section

#### 4.3 Test API Endpoints

```bash
# Test health endpoint
curl https://your-domain.com/api/health

# Test image upload (cần auth token)
curl -X POST https://your-domain.com/api/storage/upload \
  -F "file=@test-image.jpg" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Check response time
time curl https://your-domain.com/api/health
```

**Expected:**
- Health: < 100ms
- Image upload: < 1s (trước đây 2-3s)

---

### Phase 5: Performance Monitoring (24 giờ)

#### 5.1 Immediate Checks (0-1 giờ)

```bash
# Monitor CPU/Memory usage
docker stats --no-stream

# Check error logs
docker compose -f docker-compose.prod.yml logs api | grep -i error | tail -20

# Monitor response time
docker compose -f docker-compose.prod.yml logs api | grep "took" | tail -20
```

**Metrics cần theo dõi:**
- CPU: Giảm 20-40% so với trước
- Memory: Tương đương hoặc giảm 10%
- Response time: Giảm 3-11x
- Error rate: Không tăng

#### 5.2 Continuous Monitoring (1-24 giờ)

- [ ] Check Sentry errors mỗi 4 giờ
- [ ] Monitor server resources: `htop` hoặc `docker stats`
- [ ] Check user reports/complaints
- [ ] Verify payment transactions still working

**Thresholds:**
- Error rate tăng > 10% → Investigate
- CPU > 90% sustained → Check memory leak
- Response time tăng → Check logs

---

### Phase 6: Rollback Plan (Nếu Cần)

#### 6.1 Soft Rollback (Disable Rust, Keep Container)

```bash
# SSH vào VPS
cd ~/tramhuong-deploy

# Disable Rust
sed -i 's/USE_RUST_IMAGE=true/USE_RUST_IMAGE=false/' .env
sed -i 's/USE_RUST_EXCEL=true/USE_RUST_EXCEL=false/' .env

# Restart API
docker compose -f docker-compose.prod.yml restart api

# Verify fallback
docker compose -f docker-compose.prod.yml logs api | tail -20
# Should see: "Using Sharp fallback" or "Using ExcelJS fallback"
```

**Use case:** Rust có bug nhỏ, muốn fallback tạm thời

#### 6.2 Hard Rollback (Deploy Previous Version)

```bash
# Trên máy local
git log --oneline  # Tìm commit trước khi có Rust
git revert <commit-sha>
git push origin main

# GitHub Actions sẽ auto deploy version cũ
```

**Use case:** Rust gây lỗi nghiêm trọng, cần rollback hoàn toàn

#### 6.3 Emergency Rollback (Manual)

```bash
# SSH vào VPS
cd ~/tramhuong-deploy

# Restore backup .env
cp .env.backup .env

# Use old Docker image
# Edit docker-compose.prod.yml: Xoá API_TAG hoặc set TAG=latest
docker compose -f docker-compose.prod.yml pull api
docker compose -f docker-compose.prod.yml up -d api
```

**Use case:** GitHub Actions lỗi, cần rollback thủ công ngay

---

## 🎯 Success Criteria

Deployment được coi là **thành công** khi:

### Must Have (Bắt buộc)

- [x] Container start thành công
- [x] Health endpoint trả về 200 OK
- [x] Không có error critical trong logs
- [x] User có thể upload ảnh
- [x] Admin có thể import Excel
- [x] Payment transactions vẫn hoạt động

### Should Have (Nên có)

- [x] Logs show "Rust loaded successfully"
- [x] Response time giảm > 2x
- [x] CPU usage giảm > 15%
- [x] Error rate không tăng
- [x] Zero downtime during deploy

### Nice to Have (Tốt nếu có)

- [x] Response time giảm > 3x
- [x] CPU usage giảm > 30%
- [x] Memory usage giảm hoặc không đổi
- [x] User feedback tích cực về tốc độ

---

## 📊 Deployment Timeline

| Time | Activity | Expected Duration |
|------|----------|------------------|
| T-30 min | Test local, verify files | 10 min |
| T-20 min | Update VPS .env | 5 min |
| T-15 min | Trigger GitHub Actions | 1 min |
| T-5 min | Monitor build & deploy | 10 min |
| T+0 | Deployment complete | - |
| T+5 min | Verify logs & endpoints | 5 min |
| T+1 hour | First checkpoint | - |
| T+4 hours | Second checkpoint | - |
| T+24 hours | Final checkpoint | - |

**Total:** ~30 phút active work, 24 giờ monitoring

---

## 🐛 Troubleshooting Guide

### Issue 1: "Cannot find module rust-modules"

**Symptoms:**
```
Error: Cannot find module '../../rust-modules/image-processor'
```

**Diagnosis:**
```bash
# Check Rust files trong container
docker compose exec api ls -la /app/rust-modules/
```

**Fix:**
- Verify Dockerfile.rust đang được dùng (không phải Dockerfile cũ)
- Check GitHub Actions logs: "Build and push API image (Rust-enabled)"
- Re-deploy với `docker-compose.prod.yml` updated

### Issue 2: "dlopen failed: libc6 not found"

**Symptoms:**
```
Error loading shared library: libc6.so.1: cannot open shared object file
```

**Diagnosis:**
```bash
docker compose exec api ldd /app/rust-modules/image-processor/*.node
```

**Fix:**
- Dockerfile.rust có `apt-get install libc6 libgcc-s1`
- Rebuild image với Dockerfile.rust

### Issue 3: "Build too slow (>15 minutes)"

**Symptoms:**
- GitHub Actions timeout
- Docker build takes >15 min

**Diagnosis:**
- No Cargo cache
- Building from scratch mỗi lần

**Fix:**
1. GitHub Actions: Cache đã có trong deploy-rust.yml
2. Local: Pre-build Rust trước khi docker build

### Issue 4: "API not responding after deploy"

**Symptoms:**
```
❌ API did not start
```

**Diagnosis:**
```bash
docker compose logs api | tail -50
```

**Fix:**
1. Check .env có đầy đủ variables
2. Check Supabase connection
3. Soft rollback: Set USE_RUST_IMAGE=false

---

## 📝 Post-Deploy Report Template

```markdown
## Rust Optimization Deployment Report

**Date:** YYYY-MM-DD
**Version:** rust-{commit-sha}
**Deployed by:** {your-name}

### Deployment Status
- [x] Deployment completed successfully
- [x] All services running
- [x] Rust modules loaded

### Performance Metrics
- **Image Processing:** X.Xs → Y.Ys (Zx faster)
- **Excel Import:** X.Xs → Y.Ys (Zx faster)
- **CPU Usage:** X% → Y% (Z% reduction)
- **Memory Usage:** XMB → YMB (Z% change)

### Issues Encountered
- None / [List issues]

### Action Items
- [ ] Monitor for 24h
- [ ] Update documentation
- [ ] Notify team

### Rollback Plan
Tested: Yes/No
Time to rollback: X minutes
```

---

## ✅ Final Checklist

Trước khi deploy:
- [ ] All tests pass locally
- [ ] Docker build test successful
- [ ] VPS has enough disk space (2GB+)
- [ ] Backup .env file
- [ ] Team notified về deploy time

Trong lúc deploy:
- [ ] GitHub Actions green
- [ ] No critical errors in logs
- [ ] Health endpoint responds
- [ ] Rust modules loaded

Sau deploy:
- [ ] Performance monitoring active
- [ ] Error tracking setup
- [ ] User testing planned
- [ ] Rollback plan documented

---

**Ready to deploy? Let's go! 🚀**

Nếu có vấn đề, refer to:
1. VPS_RUST_QUICK_START.md - Hướng dẫn nhanh
2. VPS_RUST_DEPLOYMENT_GUIDE.md - Tài liệu chi tiết
3. GitHub Actions logs - Build & deploy logs
4. Docker logs - Runtime errors

Good luck! 🎉

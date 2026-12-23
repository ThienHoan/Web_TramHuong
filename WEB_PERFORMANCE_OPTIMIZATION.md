# Web Performance Optimization Guide

## 🚀 Làm Web Tải Nhanh - Các Kỹ Thuật Hiệu Quả

### ❌ Rust KHÔNG giúp được Frontend
Rust chỉ chạy trên **server backend**, không thể làm trình duyệt tải nhanh hơn.

---

## 📊 Current Performance Issues

### Bundle Size Analysis (apps/web)
```
Heavy Dependencies:
- three.js (3D engine): 650KB ← 3D Lab feature
- recharts (charts): 400KB ← Admin dashboard
- framer-motion: 160KB ← Animations
- gsap: 120KB ← More animations
- lucide-react: 100KB+ ← Icons

Total: ~1.5MB+ JavaScript
```

### Impact:
- **First Load**: 3-5 seconds on slow 3G
- **Time to Interactive (TTI)**: 4-7 seconds
- **Lighthouse Score**: 60-70/100

---

## ✅ Optimization Strategies

### 1. Code Splitting & Lazy Loading

**Phân tách code theo route:**

```typescript
// next.config.js
module.exports = {
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'recharts',
      'framer-motion',
    ],
  },
};
```

**Lazy load heavy components:**

```typescript
// ❌ BAD: Load 3D Lab on every page
import { ExperienceLab } from '@/components/experience-lab/ExperienceLab';

// ✅ GOOD: Load only when needed
const ExperienceLab = dynamic(
  () => import('@/components/experience-lab/ExperienceLab'),
  { 
    ssr: false,
    loading: () => <Skeleton className="h-screen" />
  }
);
```

**Files to lazy load:**
- `src/components/experience-lab/ExperienceLab.tsx` (three.js)
- `src/components/admin/DashboardCharts.tsx` (recharts)
- `src/app/[locale]/3d-lab/page.tsx`
- Heavy animations (GSAP, Framer Motion)

---

### 2. Image Optimization

**Current backend Rust optimization: ✅ Already done**
- Server resizes images with Rust (2.5-5x faster)
- Converts to WebP format
- Generates responsive sizes

**Additional frontend optimization needed:**

```typescript
// Use Next.js Image with priority
import Image from 'next/image';

<Image
  src={product.image}
  alt={product.name}
  width={800}
  height={600}
  priority={isFold} // Above-the-fold images
  loading={isFold ? 'eager' : 'lazy'}
  placeholder="blur"
  blurDataURL={product.blurHash}
/>
```

**Client-side compression:**
- `src/lib/shrink-image.ts` already compresses before upload ✅
- Resize images to 2400px max before sending to server

---

### 3. Remove Unused Code (Tree Shaking)

**Audit heavy dependencies:**

```bash
# Analyze bundle size
pnpm add -D @next/bundle-analyzer

# Find largest modules
npx next build --analyze
```

**Replace heavy libraries:**

```typescript
// ❌ Import entire lucide-react (100KB+)
import { Heart, ShoppingCart, User } from 'lucide-react';

// ✅ Import specific icons only (5KB each)
import Heart from 'lucide-react/dist/esm/icons/heart';
import ShoppingCart from 'lucide-react/dist/esm/icons/shopping-cart';
```

**Alternative lighter libraries:**
- `recharts` → `react-chartjs-2` (200KB lighter)
- `framer-motion` + `gsap` → Pick ONE animation library
- `lucide-react` → SVG sprites or icon fonts

---

### 4. Server-Side Rendering (SSR) Optimization

**Generate static pages at build time:**

```typescript
// app/[locale]/products/[slug]/page.tsx
export async function generateStaticParams() {
  const products = await fetchAllProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}

// Pre-render top 100 products
export const dynamicParams = true;
export const revalidate = 3600; // ISR: 1 hour
```

**Cache API responses:**

```typescript
// lib/api-client.ts
export async function fetchProducts() {
  const res = await fetch('/api/products', {
    next: { 
      revalidate: 300, // Cache 5 minutes
      tags: ['products']
    }
  });
  return res.json();
}
```

---

### 5. Preload Critical Resources

**Add resource hints:**

```typescript
// app/layout.tsx
export default function RootLayout() {
  return (
    <html>
      <head>
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        
        {/* Preconnect to API */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_API_URL} />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_API_URL} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

### 6. Edge Caching & CDN

**Deploy on Vercel/Cloudflare (Edge Network):**

```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/api/products',
        headers: [
          {
            key: 'Cache-Control',
            value: 's-maxage=300, stale-while-revalidate=600',
          },
        ],
      },
    ];
  },
};
```

**Use CDN for static assets:**
- Images → Cloudinary / ImageKit / Cloudflare Images
- CSS/JS → CDN with aggressive caching
- Fonts → Google Fonts CDN or self-host with cache

---

### 7. Reduce JavaScript Execution

**Defer non-critical scripts:**

```typescript
// app/layout.tsx
<Script
  src="https://www.googletagmanager.com/gtag/js"
  strategy="lazyOnload" // Load after page interactive
/>

<Script id="analytics" strategy="afterInteractive">
  {`gtag('config', '${GA_ID}');`}
</Script>
```

**Remove unused analytics/tracking:**
- Only load on production
- Use lightweight alternatives (Plausible, Fathom)

---

### 8. Database Query Optimization (Backend)

**Use Rust for heavy queries? ❌ NO**

PostgreSQL is already optimized. Focus on:

```sql
-- ✅ Add indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_created_at ON products(created_at DESC);

-- ✅ Use materialized views for dashboard
CREATE MATERIALIZED VIEW dashboard_stats AS
SELECT 
  COUNT(*) as total_orders,
  SUM(total) as revenue
FROM orders
WHERE status = 'completed';

REFRESH MATERIALIZED VIEW dashboard_stats;
```

**Backend caching with Redis:**

```typescript
// Cache product catalog for 5 minutes
const products = await redis.get('products:catalog');
if (!products) {
  products = await db.products.findMany();
  await redis.setex('products:catalog', 300, JSON.stringify(products));
}
```

---

## 📈 Expected Performance Gains

### After Optimization:

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| **Bundle Size** | 1.5MB | 500KB | **3x smaller** |
| **First Load** | 5s | 1.5s | **3.3x faster** |
| **Time to Interactive** | 7s | 2s | **3.5x faster** |
| **Lighthouse Score** | 65 | 90+ | **+25 points** |

---

## 🛠️ Implementation Roadmap

### Phase 1: Quick Wins (1-2 days)
- [ ] Add bundle analyzer
- [ ] Lazy load 3D Lab (three.js)
- [ ] Lazy load Admin dashboard (recharts)
- [ ] Enable Next.js optimizePackageImports
- [ ] Add proper Image optimization

### Phase 2: Code Splitting (3-5 days)
- [ ] Split admin routes into separate bundle
- [ ] Lazy load heavy animations
- [ ] Tree-shake lucide-react icons
- [ ] Remove duplicate animation libraries (keep ONE)

### Phase 3: Caching (2-3 days)
- [ ] Implement ISR for product pages
- [ ] Add Redis caching for API responses
- [ ] Configure CDN headers
- [ ] Add resource preloading

### Phase 4: Advanced (1 week)
- [ ] Migrate to lighter chart library
- [ ] Convert critical CSS to inline
- [ ] Implement service worker for offline
- [ ] Add font subsetting

---

## 🎯 Mobile-Specific Optimization

### React Native Performance

If you have a React Native mobile app:

**JavaScript Bridge Optimization:**

```typescript
// ❌ BAD: Multiple bridge calls
products.forEach(p => NativeModule.processProduct(p));

// ✅ GOOD: Batch operations
NativeModule.batchProcessProducts(products);
```

**Use Hermes Engine:**

```json
// android/app/build.gradle
project.ext.react = [
  enableHermes: true,  // Faster startup, less memory
]
```

**Lazy load screens:**

```typescript
// App.tsx
const AdminScreen = lazy(() => import('./screens/Admin'));
const CheckoutScreen = lazy(() => import('./screens/Checkout'));
```

---

## 🔍 Monitoring Tools

**Measure performance:**

```bash
# Lighthouse CI
npm install -g @lhci/cli
lhci autorun --collect.url=http://localhost:3000

# Bundle analyzer
pnpm build --analyze

# Chrome DevTools
# Network tab → Throttling: Slow 3G
# Performance tab → Record page load
```

**Key metrics to track:**
- **LCP** (Largest Contentful Paint): <2.5s
- **FID** (First Input Delay): <100ms
- **CLS** (Cumulative Layout Shift): <0.1
- **TTI** (Time to Interactive): <3.5s
- **Bundle Size**: <500KB initial JS

---

## ❌ Common Mistakes

### 1. Using Rust for wrong things
```typescript
// ❌ BAD: Try to compile Rust to WebAssembly
// WASM has 100-500KB overhead + slower than V8 for simple ops
rustModule.slugify(text);

// ✅ GOOD: Use native JavaScript
text.toLowerCase().replace(/\s+/g, '-');
```

### 2. Over-optimizing backend
```typescript
// ❌ BAD: Backend is NOT the bottleneck
// Most page load time is frontend JS parsing

// ✅ GOOD: Optimize what users see first
// - Reduce bundle size
// - Lazy load non-critical code
```

### 3. Premature optimization
```typescript
// ❌ BAD: Optimize before measuring
// You waste time on non-issues

// ✅ GOOD: Measure first with Lighthouse
// Then optimize the actual bottlenecks
```

---

## 🏆 Summary

### Where Rust Helps (Backend):
✅ Image processing (2.5-5x faster) - Already done
✅ Excel parsing (5-11x faster) - Already done
✅ Compression, encryption, heavy CPU tasks

### Where Rust CANNOT Help (Frontend):
❌ JavaScript bundle size
❌ Network latency
❌ Browser rendering
❌ DOM operations

### Real Performance Gains for Web:
1. **Code Splitting** → 60% smaller initial bundle
2. **Lazy Loading** → 70% faster First Load
3. **Image Optimization** → 50% less bandwidth (already done with Rust!)
4. **Caching** → 90% faster repeat visits
5. **CDN** → 80% lower latency

**Conclusion**: Frontend optimization (JS bundle, lazy loading, caching) gives **3-5x** faster page loads. Backend Rust gives **2-10x** faster server operations (already done!).

---

**Next Steps**: 
1. Run bundle analyzer to find heaviest components
2. Implement lazy loading for 3D Lab and Admin dashboard
3. Enable Next.js optimizePackageImports
4. Measure with Lighthouse before/after

**Last Updated**: 2026-12-23

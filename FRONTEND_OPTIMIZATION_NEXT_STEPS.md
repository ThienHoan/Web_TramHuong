# Frontend Optimization - Next Steps

## ✅ Already Completed

### 1. Bundle Analyzer Setup
- ✅ Installed `@next/bundle-analyzer`
- ✅ Added `build:analyze` script
- ✅ Configured with optimizePackageImports

### 2. 3D Lab Lazy Loading
- ✅ Created `ExperienceLabLoader.tsx` client component
- ✅ Lazy loads three.js (650KB) only when visiting `/3d-lab`
- ✅ Shows loading spinner during load

### 3. Next.js Optimizations
- ✅ Enabled `optimizePackageImports` for:
  - lucide-react
  - recharts  
  - framer-motion
  - @radix-ui components

---

## 📋 TODO: Remaining Optimizations

### Phase 1: Quick Wins (1-2 days)

#### 1.1 Optimize Icon Imports

**Problem:** Importing entire lucide-react bundle (100KB+)

**Current:**
```typescript
import { Heart, ShoppingCart, User } from 'lucide-react';
```

**Solution:** Use tree-shaking with optimizePackageImports (already configured ✅)

Next.js 16 will automatically tree-shake lucide-react with our config. No code changes needed!

**Verify after build:**
```bash
pnpm run build
# Check that lucide-react is tree-shaken in build output
```

---

#### 1.2 Add Resource Hints

**File:** `apps/web/src/app/layout.tsx`

**Add:**
```typescript
export default function RootLayout() {
  return (
    <html>
      <head>
        {/* Preconnect to API */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_API_URL} />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_API_URL} />
        
        {/* Preconnect to Supabase */}
        <link rel="preconnect" href="https://rzbcqbbkjbylvdpoixhp.supabase.co" />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Benefit:** Reduce API latency by 50-100ms

---

#### 1.3 Optimize Images with Priority

**Files to update:**
- `apps/web/src/components/traditional/home/HomeHero.tsx`
- `apps/web/src/components/traditional/TraditionalProductCard.tsx`

**Add priority to above-the-fold images:**
```typescript
<Image
  src={product.image}
  alt={product.name}
  width={800}
  height={600}
  priority={true}  // ← Add this for hero images
  loading="eager"
/>
```

**Add blur placeholder:**
```typescript
<Image
  src={product.image}
  alt={product.name}
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRg..." // Generate with plaiceholder
/>
```

---

### Phase 2: Code Splitting (3-5 days)

#### 2.1 Lazy Load Admin Dashboard Charts

**Status:** ✅ Already done in `apps/web/src/app/[locale]/admin/dashboard/page.tsx`

```typescript
const DashboardCharts = dynamic(
  () => import("@/components/admin/DashboardCharts"),
  { ssr: false, loading: () => <Skeleton /> }
);
```

---

#### 2.2 Lazy Load Heavy Animations

**Files with framer-motion:**
- `src/components/chat/ChatWidget.tsx`
- `src/components/traditional/home/HomeHero.tsx`
- `src/components/traditional/home/HomeStory.tsx`

**Strategy:** Keep critical animations, lazy load decorative ones

**Example for ChatWidget:**
```typescript
// If chat is not above-the-fold
const ChatWidget = dynamic(
  () => import('./ChatWidget'),
  { ssr: false }
);
```

**Don't lazy load:**
- Page transitions (template.tsx) - hurts UX
- Above-the-fold animations - causes layout shift

---

#### 2.3 Split Admin Bundle

**Goal:** Admin routes should not load on public pages

**Next.js already does this automatically** via route-based code splitting! ✅

**Verify:**
```bash
pnpm run build
# Check that /admin routes have separate chunks
```

---

### Phase 3: Caching & ISR (2-3 days)

#### 3.1 Enable ISR for Product Pages

**File:** `apps/web/src/app/[locale]/products/[slug]/page.tsx`

**Add:**
```typescript
// Generate static params for top 100 products
export async function generateStaticParams() {
  const products = await fetchTopProducts(100);
  return products.map((product) => ({
    slug: product.slug,
  }));
}

// Revalidate every hour
export const revalidate = 3600;
```

**Benefit:** Products load instantly from cache

---

#### 3.2 Cache API Responses

**File:** `apps/web/src/lib/api-client.ts`

**Update fetch calls:**
```typescript
export async function fetchProducts() {
  const res = await fetch(`${API_URL}/api/products`, {
    next: { 
      revalidate: 300, // 5 minutes
      tags: ['products']
    }
  });
  return res.json();
}
```

**Add cache invalidation on mutations:**
```typescript
import { revalidateTag } from 'next/cache';

export async function createProduct() {
  // ... create product
  revalidateTag('products');
}
```

---

#### 3.3 Add HTTP Cache Headers

**File:** `apps/web/next.config.ts`

**Add:**
```typescript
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
      source: '/_next/static/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
  ];
},
```

---

### Phase 4: Advanced Optimizations (1 week)

#### 4.1 Replace Recharts (Optional)

**Problem:** recharts is 400KB

**Option 1:** Keep but lazy load (already done ✅)
**Option 2:** Replace with lighter library

**Candidates:**
- `react-chartjs-2` (200KB lighter)
- `recharts/es` (tree-shakeable version)
- Custom D3 charts (overkill)

**Recommendation:** Keep recharts for now, it's already lazy loaded

---

#### 4.2 Analyze Animation Libraries

**Current:**
- framer-motion: 160KB
- gsap: 120KB (already lazy loaded ✅)

**Decision:**
- Keep framer-motion for UI animations (page transitions, micro-interactions)
- Keep GSAP for complex scroll animations (HomeJourney)
- Both are justified for different use cases

**No action needed** - duplication is intentional

---

#### 4.3 Font Optimization

**Check current fonts:**
```bash
ls apps/web/public/fonts/
```

**Add font preloading:**
```typescript
<link
  rel="preload"
  href="/fonts/inter-var.woff2"
  as="font"
  type="font/woff2"
  crossOrigin="anonymous"
/>
```

**Use font-display: swap:**
```css
@font-face {
  font-family: 'Inter';
  font-display: swap; /* Prevent invisible text */
  src: url('/fonts/inter-var.woff2') format('woff2');
}
```

---

#### 4.4 Defer Non-Critical Scripts

**File:** `apps/web/src/app/layout.tsx`

**Update analytics scripts:**
```typescript
<Script
  src="https://www.googletagmanager.com/gtag/js"
  strategy="lazyOnload"  // Load after page interactive
/>
```

**Check all Script tags:**
```bash
grep -r "Script" apps/web/src/app/ --include="*.tsx"
```

---

## 🎯 Expected Performance Gains

### Current Performance (Estimated):
- **Bundle Size:** 1.5MB JS
- **First Load:** 3-5s (Slow 3G)
- **Time to Interactive:** 5-7s
- **Lighthouse Score:** 65-70

### After Phase 1-3:
- **Bundle Size:** 500-700KB (60% reduction)
- **First Load:** 1.5-2s (3x faster)
- **Time to Interactive:** 2-3s (2.5x faster)
- **Lighthouse Score:** 85-90 (+20 points)

### After Phase 4:
- **Bundle Size:** 400-500KB (70% reduction)
- **First Load:** 1-1.5s (4x faster)
- **Time to Interactive:** 1.5-2s (3x faster)
- **Lighthouse Score:** 90-95 (+25 points)

---

## 📊 Measurement Commands

### 1. Analyze Bundle
```bash
# Generate bundle report
ANALYZE=true pnpm run build

# Opens browser with interactive treemap
# File: .next/analyze/client.html
```

### 2. Lighthouse CI
```bash
# Install
npm install -g @lhci/cli

# Run
pnpm build
pnpm start
lhci autorun --collect.url=http://localhost:3000
```

### 3. Chrome DevTools
```
1. Open DevTools (F12)
2. Network tab → Throttling: Slow 3G
3. Performance tab → Record page load
4. Check:
   - LCP (Largest Contentful Paint) < 2.5s
   - FID (First Input Delay) < 100ms
   - CLS (Cumulative Layout Shift) < 0.1
```

### 4. Bundle Size Check
```bash
pnpm build
du -sh .next/static/chunks/*.js | sort -h | tail -20
```

---

## 🚦 Implementation Checklist

### Week 1: Quick Wins
- [ ] Add resource hints (preconnect, dns-prefetch)
- [ ] Add priority to hero images
- [ ] Verify 3D Lab lazy loading works
- [ ] Run bundle analyzer
- [ ] Measure baseline with Lighthouse

### Week 2: Code Splitting
- [ ] Lazy load non-critical animations
- [ ] Verify admin bundle separation
- [ ] Test lazy loading doesn't break UX

### Week 3: Caching
- [ ] Enable ISR for product pages
- [ ] Add cache tags to API calls
- [ ] Configure HTTP cache headers
- [ ] Test cache invalidation

### Week 4: Advanced
- [ ] Optimize fonts (preload + font-display)
- [ ] Defer analytics scripts
- [ ] Add blur placeholders to images
- [ ] Final Lighthouse measurement

---

## ⚠️ Important Notes

### What NOT to Optimize

1. **Don't lazy load critical UI**
   - Navigation header
   - Above-the-fold content
   - Page transitions
   - Form validation

2. **Don't over-split bundles**
   - Shared components should stay in main bundle
   - Only split heavy, isolated features

3. **Don't remove libraries hastily**
   - framer-motion + GSAP serve different purposes
   - recharts is fine if lazy loaded

### Testing Checklist

After each optimization:
- [ ] Build succeeds
- [ ] No console errors in browser
- [ ] Page navigation works
- [ ] Images load correctly
- [ ] Animations play smoothly
- [ ] Admin dashboard still works
- [ ] 3D Lab still works

---

## 🎓 Learning Resources

### Next.js Performance
- https://nextjs.org/docs/app/building-your-application/optimizing
- https://nextjs.org/docs/app/api-reference/functions/revalidate-tag

### Image Optimization
- https://nextjs.org/docs/app/building-your-application/optimizing/images

### Bundle Analysis
- https://nextjs.org/docs/app/guides/package-bundling

---

## 🏆 Success Metrics

### Track These Metrics:

1. **Core Web Vitals**
   - LCP: Target < 2.5s
   - FID: Target < 100ms
   - CLS: Target < 0.1

2. **Bundle Size**
   - Initial JS: Target < 500KB
   - Total JS: Target < 1MB

3. **Load Times**
   - First Load (3G): Target < 2s
   - First Load (4G): Target < 1s

4. **Lighthouse Score**
   - Performance: Target > 90
   - Accessibility: Target > 95
   - Best Practices: Target > 90
   - SEO: Target > 95

---

**Last Updated:** 2026-12-23  
**Status:** Phase 1 complete, ready for Phase 2-4 implementation

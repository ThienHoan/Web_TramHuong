import type { MetadataRoute } from 'next';
import { getProductsPaginated, getPosts, getCategories } from '@/lib/api-client';
import { absoluteUrl } from '@/lib/seo';

// Upper bound for regenerating the sitemap. The underlying fetches use shorter
// revalidate windows (60–120s), and Next.js uses the lowest value for the route.
export const revalidate = 3600;

const locales = ['vi', 'en'];
const STATIC_PATHS = ['', '/products', '/blog', '/contact', '/partnership', '/about'];
const validDate = (value?: string) => value && !Number.isNaN(Date.parse(value)) ? new Date(value) : undefined;
const alternates = (path: string) => ({ languages: {
  ...Object.fromEntries(locales.map(locale => [locale, absoluteUrl(`/${locale}${path}`)])),
  'x-default': absoluteUrl(`/vi${path}`),
} });

async function productEntries(locale: string): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const populated = new Set<string>();
  try {
    const seen = new Set<string>();
    for (let page = 1; ; page++) {
      const { data = [], meta } = await getProductsPaginated(locale, { limit: 100, page });
      const fresh = data.filter(product => !seen.has(product.id));
      for (const product of fresh) {
        seen.add(product.id);
        if (product.is_active === false || !product.slug) continue;
        if (product.category_id) populated.add(String(product.category_id));
        if (product.category?.id) populated.add(String(product.category.id));
        entries.push({
          url: absoluteUrl(`/${locale}/products/${product.slug}`),
          lastModified: validDate(product.updated_at), images: product.images?.map(absoluteUrl),
          alternates: alternates(`/products/${product.slug}`),
        });
      }
      if (!fresh.length || page >= (meta?.last_page || 1)) break;
    }
  } catch (error) {
    console.error(`[sitemap] products (${locale}) failed:`, error);
  }
  try {
    const categories = await getCategories(locale);
    for (const category of categories.filter(category => category.is_active && category.slug && populated.has(String(category.id)))) {
      entries.push({ url: absoluteUrl(`/${locale}/products/category/${category.slug}`), alternates: alternates(`/products/category/${category.slug}`) });
    }
  } catch (error) {
    console.error(`[sitemap] categories (${locale}) failed:`, error);
  }
  return entries;
}

async function postEntries(): Promise<MetadataRoute.Sitemap> {
  // Posts currently have a single Vietnamese body; do not submit duplicate English URLs.
  const entries: MetadataRoute.Sitemap = [];
  try {
    const seenPosts = new Set<string>();
    for (let page = 1; ; page++) {
      const { data = [], meta } = await getPosts({ status: 'published', limit: 100, page });
      const fresh = data.filter(post => !seenPosts.has(post.id));
      for (const post of fresh) {
        seenPosts.add(post.id);
        entries.push({ url: absoluteUrl(`/vi/blog/${post.slug}`), lastModified: validDate(post.updated_at || post.published_at || post.created_at) });
      }
      if (!fresh.length || page >= (meta?.totalPages || 1)) break;
    }
  } catch (error) {
    console.error('[sitemap] posts failed:', error);
  }
  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const path of STATIC_PATHS) {
      entries.push({ url: absoluteUrl(`/${locale}${path}`), alternates: alternates(path) });
    }
    entries.push(...await productEntries(locale));
  }
  entries.push(...await postEntries());
  return entries;
}

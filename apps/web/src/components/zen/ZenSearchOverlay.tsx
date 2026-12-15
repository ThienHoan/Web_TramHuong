'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import useSWR from 'swr';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Loader2,
  Package,
  ReceiptText,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { useDebounce } from '@/hooks/useDebounce';
import { getCategories, getPosts, getProductsPaginated } from '@/lib/api-client';
import { linkableCategories } from '@/lib/stocked-categories';
import { allProductsHref } from '@/lib/catalog';
import { BLOG_CATEGORIES, blogCategory, blogUrl } from '@/lib/blog';
import { formatVnd, priceRange } from '@/lib/commerce';
import type { Category, Product } from '@/types/product';
import type { BlogPost } from '@/types/blog';

interface ZenSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  locale: string;
  theme?: 'atelier' | 'zen';
}

type SearchScope = 'all' | 'products' | 'posts';

type CatalogSnapshot = {
  products: Product[];
  categories: Category[];
  posts: BlogPost[];
  hasMoreProducts: boolean;
  hasMorePosts: boolean;
};

const QUICK_CANDIDATES_VI = [
  'Vòng tay',
  'Nụ trầm',
  'Nhang trầm',
  'Trầm cảnh',
  'Kỳ nam',
  'Lư xông',
  'Tinh dầu',
  'Quà tặng',
];

const QUICK_CANDIDATES_EN = [
  'Bracelet',
  'Incense',
  'Cones',
  'Agarwood',
  'Ky Nam',
  'Burner',
  'Gift',
  'Oil',
];

function searchable(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[-_]/g, ' ');
}

function productSearchText(product: Product): string {
  return searchable(
    [
      product.translation?.title,
      product.title,
      product.slug,
      product.translation?.short_description,
      product.category?.translation?.name,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

function postSearchText(post: BlogPost, locale: string): string {
  return searchable(
    [post.title, post.excerpt, post.slug, blogCategory(post.category, locale)]
      .filter(Boolean)
      .join(' '),
  );
}

function matchesWords(text: string, words: string[]): boolean {
  return words.every((word) => text.includes(word));
}

async function fetchSearchSnapshot(locale: string): Promise<CatalogSnapshot> {
  const [rawCategories, productPage, postPage] = await Promise.all([
    getCategories(locale),
    getProductsPaginated(locale, { limit: 100, page: 1 }),
    getPosts({ limit: 30, status: 'published' }),
  ]);

  const products = (productPage.data || []).filter(
    (product) => product.is_active !== false,
  );
  const hasMoreProducts = (productPage.meta?.last_page || 1) > 1;

  let categories: Category[];
  if (!hasMoreProducts) {
    const stockedIds = new Set<string>();
    for (const product of products) {
      if (product.category_id) stockedIds.add(String(product.category_id));
      if (product.category?.id) stockedIds.add(String(product.category.id));
    }
    categories = rawCategories.filter(
      (category) =>
        category.is_active !== false && stockedIds.has(String(category.id)),
    );
  } else {
    categories = await linkableCategories(locale, rawCategories);
  }

  return {
    products,
    categories,
    posts: postPage.data || [],
    hasMoreProducts,
    hasMorePosts: (postPage.meta?.totalPages || 1) > 1,
  };
}

export default function ZenSearchOverlay({
  isOpen,
  onClose,
  locale,
  theme,
}: ZenSearchOverlayProps) {
  const en = locale !== 'vi';
  const t = (vi: string, english: string) => (en ? english : vi);
  const isAtelier = (theme ?? (en ? 'zen' : 'atelier')) === 'atelier';

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const debouncedQuery = useDebounce(query.trim(), 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const { data: snapshot, isLoading: catalogLoading } = useSWR(
    isOpen ? ['nav-search-snapshot', locale] : null,
    () => fetchSearchSnapshot(locale),
    { revalidateOnFocus: false, dedupingInterval: 60000 },
  );

  const shouldRemoteProducts =
    isOpen && Boolean(snapshot?.hasMoreProducts && debouncedQuery);
  const { data: remoteProducts, isLoading: remoteProductsLoading } = useSWR(
    shouldRemoteProducts
      ? ['nav-search-products', locale, debouncedQuery]
      : null,
    async () => {
      const res = await getProductsPaginated(locale, {
        search: debouncedQuery,
        limit: 8,
      });
      return (res.data || []).filter((product) => product.is_active !== false);
    },
    { revalidateOnFocus: false },
  );

  const shouldRemotePosts =
    isOpen && Boolean(snapshot?.hasMorePosts && debouncedQuery);
  const { data: remotePosts, isLoading: remotePostsLoading } = useSWR(
    shouldRemotePosts ? ['nav-search-posts', debouncedQuery] : null,
    async () => {
      const res = await getPosts({
        search: debouncedQuery,
        limit: 6,
        status: 'published',
      });
      return res.data || [];
    },
    { revalidateOnFocus: false },
  );

  // Lock body scroll and focus input when open
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const words = useMemo(
    () => searchable(trimmedQuery).split(/\s+/).filter(Boolean),
    [trimmedQuery],
  );

  const matchedProducts = useMemo(() => {
    if (!hasQuery || !snapshot) return [];
    const local = snapshot.products.filter((product) =>
      matchesWords(productSearchText(product), words),
    );
    if (!remoteProducts?.length) return local;
    const seen = new Set(local.map((p) => p.id));
    return [...local, ...remoteProducts.filter((p) => !seen.has(p.id))];
  }, [hasQuery, snapshot, words, remoteProducts]);

  const matchedPosts = useMemo(() => {
    if (!hasQuery || !snapshot) return [];
    const local = snapshot.posts.filter((post) =>
      matchesWords(postSearchText(post, locale), words),
    );
    if (!remotePosts?.length) return local;
    const seen = new Set(local.map((p) => p.id));
    return [...local, ...remotePosts.filter((p) => !seen.has(p.id))];
  }, [hasQuery, snapshot, words, remotePosts, locale]);

  const featuredProducts = useMemo(() => {
    if (!snapshot?.products.length) return [];
    return [...snapshot.products]
      .sort((a, b) => Number(!!b.is_featured) - Number(!!a.is_featured))
      .slice(0, 4);
  }, [snapshot]);

  const latestPosts = useMemo(
    () => (snapshot?.posts || []).slice(0, 2),
    [snapshot],
  );

  // Only show quick search chips that actually match existing products/posts.
  const quickSuggestions = useMemo(() => {
    if (!snapshot) return [];
    const candidates = en ? QUICK_CANDIDATES_EN : QUICK_CANDIDATES_VI;
    const productTexts = snapshot.products.map(productSearchText);
    const postTexts = snapshot.posts.map((post) => postSearchText(post, locale));
    const corpus = [...productTexts, ...postTexts];

    const matched: string[] = [];
    for (const term of candidates) {
      const termWords = searchable(term).split(/\s+/).filter(Boolean);
      if (corpus.some((text) => matchesWords(text, termWords))) {
        matched.push(term);
      }
      if (matched.length >= 6) break;
    }

    if (matched.length < 4) {
      for (const category of snapshot.categories) {
        const label = category.translation?.name || category.slug;
        if (
          label &&
          !matched.some((item) => searchable(item) === searchable(label))
        ) {
          matched.push(label);
        }
        if (matched.length >= 6) break;
      }
    }

    return matched;
  }, [snapshot, en, locale]);

  const isSearchingRemote =
    hasQuery && (remoteProductsLoading || remotePostsLoading);

  const navigateTo = (path: string) => {
    onClose();
    router.push(path);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmedQuery) {
      inputRef.current?.focus();
      return;
    }
    if (
      scope === 'posts' ||
      (scope === 'all' &&
        matchedProducts.length === 0 &&
        matchedPosts.length > 0)
    ) {
      navigateTo(blogUrl({ search: trimmedQuery }));
      return;
    }
    navigateTo(`/products?search=${encodeURIComponent(trimmedQuery)}`);
  };

  if (!isOpen) return null;

  const showProducts = scope === 'all' || scope === 'products';
  const showPosts = scope === 'all' || scope === 'posts';
  const visibleProducts = matchedProducts.slice(
    0,
    scope === 'products' ? 8 : 4,
  );
  const visiblePosts = matchedPosts.slice(0, scope === 'posts' ? 6 : 3);
  const totalVisibleMatches =
    (showProducts ? matchedProducts.length : 0) +
    (showPosts ? matchedPosts.length : 0);

  // Theme-specific styling
  const styles = isAtelier
    ? {
        overlay:
          'bg-[#f8f5ee]/98 text-[#302e28] font-display backdrop-blur-md',
        headerBorder: 'border-[#ddd5c7]',
        eyebrow: 'text-[#756c5e]',
        inputBox:
          'bg-[#fffdf8] border border-[#c9c0b1] focus-within:border-[#34473b] focus-within:ring-2 focus-within:ring-[#34473b]/15 rounded-xl',
        input: 'text-[#302e28] placeholder-[#8c8374]',
        submitBtn:
          'bg-[#34473b] text-[#fffdf8] hover:bg-[#26372d] rounded-lg',
        clearBtn:
          'text-[#756c5e] hover:text-[#302e28] hover:bg-[#f0ebe1] rounded-lg',
        closeBtn:
          'text-[#302e28] hover:bg-[#f0ebe1] border border-[#ddd5c7] rounded-full',
        tabActive: 'bg-[#34473b] text-[#fffdf8] border-[#34473b]',
        tabInactive:
          'bg-[#fffdf8] text-[#575044] border-[#ddd5c7] hover:border-[#34473b] hover:text-[#302e28]',
        sectionLabel: 'text-[#785538]',
        sectionHeading: 'font-serif text-[#302e28]',
        divider: 'border-[#ddd5c7]',
        muted: 'text-[#756c5e]',
        accentLink: 'text-[#34473b] hover:text-[#26372d]',
        chip:
          'bg-[#fffdf8] border border-[#ddd5c7] text-[#302e28] hover:border-[#34473b] hover:bg-[#f0ebe1] rounded-lg',
        cardFrame: 'bg-[#ebe5d9] rounded-xl',
        cardTitle: 'font-serif text-[#302e28] group-hover:text-[#34473b]',
        postCard:
          'bg-[#fffdf8] border border-[#ddd5c7] hover:border-[#34473b]/60 rounded-xl p-3',
        footerBg: 'bg-[#f0ebe1]/80 border-t border-[#ddd5c7]',
        emptyBox: 'bg-[#fffdf8] border border-[#ddd5c7] rounded-2xl',
      }
    : {
        overlay:
          'bg-zen-50/98 dark:bg-zinc-950/98 text-zen-900 dark:text-white font-display backdrop-blur-md',
        headerBorder: 'border-zen-200 dark:border-zinc-800',
        eyebrow: 'text-zen-800/70 dark:text-zinc-400',
        inputBox:
          'bg-white dark:bg-zinc-900 border border-zen-200 dark:border-zinc-700 focus-within:border-zen-secondary focus-within:ring-2 focus-within:ring-zen-secondary/15 rounded-md',
        input:
          'text-zen-900 dark:text-white placeholder-zen-400 dark:placeholder-zinc-500',
        submitBtn:
          'bg-zen-900 text-white hover:bg-zen-800 dark:bg-white dark:text-zen-900 dark:hover:bg-zen-100 rounded-sm',
        clearBtn:
          'text-zen-800/70 dark:text-zinc-400 hover:text-zen-900 dark:hover:text-white hover:bg-zen-100 dark:hover:bg-zinc-800 rounded-sm',
        closeBtn:
          'text-zen-900 dark:text-white hover:bg-zen-100 dark:hover:bg-zinc-800 border border-zen-200 dark:border-zinc-800 rounded-full',
        tabActive:
          'bg-zen-900 text-white border-zen-900 dark:bg-white dark:text-zen-900 dark:border-white',
        tabInactive:
          'bg-white dark:bg-zinc-900 text-zen-800 dark:text-zinc-300 border-zen-200 dark:border-zinc-800 hover:border-zen-secondary',
        sectionLabel: 'text-zen-secondary dark:text-zinc-400',
        sectionHeading: 'font-serif text-zen-900 dark:text-white',
        divider: 'border-zen-200 dark:border-zinc-800',
        muted: 'text-zen-800/70 dark:text-zinc-400',
        accentLink:
          'text-zen-secondary dark:text-zinc-300 hover:text-zen-900 dark:hover:text-white',
        chip:
          'bg-white dark:bg-zinc-900 border border-zen-200 dark:border-zinc-800 text-zen-800 dark:text-zinc-300 hover:border-zen-secondary hover:text-zen-900 dark:hover:text-white rounded-sm',
        cardFrame: 'bg-zen-100 dark:bg-zinc-900 rounded-sm',
        cardTitle:
          'font-serif text-zen-900 dark:text-white group-hover:text-zen-secondary',
        postCard:
          'bg-white dark:bg-zinc-900 border border-zen-200 dark:border-zinc-800 hover:border-zen-secondary rounded-md p-3',
        footerBg:
          'bg-zen-100/70 dark:bg-zinc-900/80 border-t border-zen-200 dark:border-zinc-800',
        emptyBox:
          'bg-white dark:bg-zinc-900 border border-zen-200 dark:border-zinc-800 rounded-md',
      };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(
        'Tìm kiếm sản phẩm và bài viết',
        'Search products and journal',
      )}
      className={`fixed inset-0 z-[100] flex flex-col animate-fade-in ${styles.overlay}`}
    >
      {/* Top Search Header */}
      <div className={`border-b ${styles.headerBorder}`}>
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-4">
          <div className="flex items-center justify-between gap-4 mb-3">
            <p
              className={`text-[11px] uppercase tracking-[0.14em] font-semibold ${styles.eyebrow}`}
            >
              {t(
                'Tìm kiếm toàn trang · Sản phẩm trầm hương & Bài viết thư viện',
                'Search the store · Agarwood products & journal stories',
              )}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Đóng tìm kiếm', 'Close search')}
              className={`min-h-11 min-w-11 flex items-center justify-center transition-colors ${styles.closeBtn}`}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} role="search" className="w-full">
            <label htmlFor="nav-search-input" className="sr-only">
              {t(
                'Tìm sản phẩm trầm hương hoặc bài viết',
                'Search agarwood products or journal stories',
              )}
            </label>
            <div
              className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 transition-all ${styles.inputBox}`}
            >
              <Search
                size={20}
                className={`shrink-0 ${styles.muted}`}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="nav-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(
                  'Nhập tên sản phẩm (vòng tay, nụ trầm, nhang…) hoặc bài viết…',
                  'Search products (bracelets, incense, cones…) or stories…',
                )}
                className={`w-full min-w-0 min-h-11 bg-transparent text-base sm:text-lg focus:outline-none [&::-webkit-search-cancel-button]:appearance-none ${styles.input}`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label={t('Xóa từ khóa', 'Clear search')}
                  className={`shrink-0 min-h-10 px-2.5 text-xs font-medium transition-colors ${styles.clearBtn}`}
                >
                  {t('Xóa', 'Clear')}
                </button>
              )}
              <button
                type="submit"
                className={`shrink-0 min-h-10 px-4 sm:px-5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${styles.submitBtn}`}
              >
                <span>{t('Tìm', 'Search')}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Scope Tabs & Quick Order Lookup Hint */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label={t('Phạm vi tìm kiếm', 'Search scope')}
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  {
                    id: 'all' as const,
                    label: t('Tất cả', 'All'),
                    count: hasQuery
                      ? matchedProducts.length + matchedPosts.length
                      : null,
                  },
                  {
                    id: 'products' as const,
                    label: t('Sản phẩm', 'Products'),
                    count: hasQuery ? matchedProducts.length : null,
                  },
                  {
                    id: 'posts' as const,
                    label: t('Bài viết', 'Journal'),
                    count: hasQuery ? matchedPosts.length : null,
                  },
                ] as const
              ).map((tab) => {
                const active = scope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setScope(tab.id)}
                    className={`min-h-9 px-3.5 text-xs font-medium border rounded-full transition-colors ${
                      active ? styles.tabActive : styles.tabInactive
                    }`}
                  >
                    {tab.label}
                    {tab.count !== null ? ` (${tab.count})` : ''}
                  </button>
                );
              })}
            </div>

            <Link
              href="/order-lookup"
              onClick={onClose}
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${styles.accentLink}`}
            >
              <ReceiptText size={14} aria-hidden="true" />
              <span>
                {t('Tìm đơn hàng đã đặt? Tra cứu đơn', 'Looking for an order? Track order')}
              </span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-9">
          {/* Initial Loading State */}
          {catalogLoading && !snapshot && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2
                size={28}
                className={`animate-spin ${styles.muted}`}
                aria-hidden="true"
              />
              <p className={`text-sm ${styles.muted}`}>
                {t('Đang tải gợi ý sản phẩm và bài viết…', 'Loading products and stories…')}
              </p>
            </div>
          )}

          {/* Empty Query: Clear Guidance + Real Categories + Real Products */}
          {!hasQuery && snapshot && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-8 lg:gap-12">
              {/* Left: Browse by Category, Quick Terms & Journal Topics */}
              <div className="space-y-7">
                {snapshot.categories.length > 0 && (
                  <section aria-labelledby="search-categories-heading">
                    <div className="flex items-center gap-2 mb-3">
                      <Package
                        size={15}
                        className={styles.sectionLabel}
                        aria-hidden="true"
                      />
                      <h2
                        id="search-categories-heading"
                        className={`text-xs uppercase tracking-[0.14em] font-semibold ${styles.sectionLabel}`}
                      >
                        {t('Danh mục sản phẩm', 'Product categories')}
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {snapshot.categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/products/category/${category.slug}`}
                          onClick={onClose}
                          className={`inline-flex items-center gap-1.5 min-h-10 px-3.5 text-sm transition-colors ${styles.chip}`}
                        >
                          <span>
                            {category.translation?.name || category.slug}
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="opacity-60"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {quickSuggestions.length > 0 && (
                  <section aria-labelledby="search-quick-heading">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles
                        size={15}
                        className={styles.sectionLabel}
                        aria-hidden="true"
                      />
                      <h2
                        id="search-quick-heading"
                        className={`text-xs uppercase tracking-[0.14em] font-semibold ${styles.sectionLabel}`}
                      >
                        {t('Từ khóa gợi ý nhanh', 'Quick searches')}
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {quickSuggestions.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            inputRef.current?.focus();
                          }}
                          className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 text-xs sm:text-sm transition-colors ${styles.chip}`}
                        >
                          <Search
                            size={13}
                            className="opacity-60"
                            aria-hidden="true"
                          />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                <section aria-labelledby="search-journal-topics">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen
                      size={15}
                      className={styles.sectionLabel}
                      aria-hidden="true"
                    />
                    <h2
                      id="search-journal-topics"
                      className={`text-xs uppercase tracking-[0.14em] font-semibold ${styles.sectionLabel}`}
                    >
                      {t('Chủ đề Thư viện hương trầm', 'Journal topics')}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BLOG_CATEGORIES.map((topic) => (
                      <Link
                        key={topic.id}
                        href={blogUrl({ category: topic.id })}
                        onClick={onClose}
                        className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 text-xs sm:text-sm transition-colors ${styles.chip}`}
                      >
                        <span>{en ? topic.en : topic.vi}</span>
                        <ArrowUpRight
                          size={14}
                          className="opacity-60"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right: Real Featured Products & Latest Stories */}
              <div className="space-y-7">
                {featuredProducts.length > 0 && (
                  <section aria-labelledby="search-featured-heading">
                    <div
                      className={`flex items-baseline justify-between gap-4 pb-2.5 mb-4 border-b ${styles.divider}`}
                    >
                      <h2
                        id="search-featured-heading"
                        className={`text-lg sm:text-xl ${styles.sectionHeading}`}
                      >
                        {t('Sản phẩm nổi bật', 'Featured products')}
                      </h2>
                      <Link
                        href={allProductsHref(locale)}
                        onClick={onClose}
                        className={`inline-flex items-center gap-1 text-xs font-medium ${styles.accentLink}`}
                      >
                        <span>{t('Xem tất cả', 'Browse all')}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {featuredProducts.map((product) => {
                        const title =
                          product.translation?.title ||
                          product.title ||
                          t('Trầm hương Thiên Phúc', 'Thien Phuc Agarwood');
                        const range = priceRange(product);
                        return (
                          <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            onClick={onClose}
                            className="group block"
                          >
                            <div
                              className={`relative aspect-square overflow-hidden mb-2.5 ${styles.cardFrame}`}
                            >
                              {product.images?.[0] ? (
                                <Image
                                  src={product.images[0]}
                                  alt={title}
                                  fill
                                  sizes="(max-width: 767px) 42vw, 220px"
                                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div
                                  className={`w-full h-full flex items-center justify-center ${styles.muted}`}
                                >
                                  <Package size={24} aria-hidden="true" />
                                </div>
                              )}
                            </div>
                            {product.category?.translation?.name && (
                              <p
                                className={`text-[11px] uppercase tracking-[0.08em] truncate ${styles.muted}`}
                              >
                                {product.category.translation.name}
                              </p>
                            )}
                            <h3
                              className={`text-sm sm:text-base leading-snug line-clamp-2 transition-colors ${styles.cardTitle}`}
                            >
                              {title}
                            </h3>
                            <p className={`text-xs sm:text-sm mt-1 ${styles.muted}`}>
                              {range.max > range.min
                                ? t('Từ ', 'From ')
                                : ''}
                              {formatVnd(range.min, locale)}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                )}

                {latestPosts.length > 0 && (
                  <section aria-labelledby="search-latest-posts">
                    <div
                      className={`flex items-baseline justify-between gap-4 pb-2.5 mb-3 border-b ${styles.divider}`}
                    >
                      <h2
                        id="search-latest-posts"
                        className={`text-lg ${styles.sectionHeading}`}
                      >
                        {t('Bài viết mới', 'Latest from the journal')}
                      </h2>
                      <Link
                        href="/blog"
                        onClick={onClose}
                        className={`inline-flex items-center gap-1 text-xs font-medium ${styles.accentLink}`}
                      >
                        <span>{t('Đọc thư viện', 'Read journal')}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {latestPosts.map((post) => (
                        <Link
                          key={post.id}
                          href={`/blog/${post.slug}`}
                          onClick={onClose}
                          className={`group flex items-center gap-3 transition-colors ${styles.postCard}`}
                        >
                          <div
                            className={`relative size-14 shrink-0 overflow-hidden ${styles.cardFrame}`}
                          >
                            {post.cover_image ? (
                              <Image
                                src={post.cover_image}
                                alt={post.title}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <div
                                className={`w-full h-full flex items-center justify-center ${styles.muted}`}
                              >
                                <BookOpen size={18} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-[11px] uppercase tracking-[0.08em] ${styles.muted}`}
                            >
                              {blogCategory(post.category, locale)}
                            </p>
                            <h3
                              className={`text-sm leading-snug line-clamp-2 transition-colors ${styles.cardTitle}`}
                            >
                              {post.title}
                            </h3>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* Active Search Results */}
          {hasQuery && (
            <div className="space-y-10">
              {isSearchingRemote && totalVisibleMatches === 0 && (
                <div className="flex justify-center py-12">
                  <Loader2
                    size={26}
                    className={`animate-spin ${styles.muted}`}
                    aria-hidden="true"
                  />
                </div>
              )}

              {/* Products Results */}
              {showProducts && visibleProducts.length > 0 && (
                <section aria-labelledby="search-results-products">
                  <div
                    className={`flex flex-wrap items-baseline justify-between gap-3 pb-3 mb-5 border-b ${styles.divider}`}
                  >
                    <h2
                      id="search-results-products"
                      className={`text-xl sm:text-2xl ${styles.sectionHeading}`}
                    >
                      {t('Sản phẩm', 'Products')} ({matchedProducts.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          `/products?search=${encodeURIComponent(trimmedQuery)}`,
                        )
                      }
                      className={`inline-flex items-center gap-1 text-xs sm:text-sm font-medium ${styles.accentLink}`}
                    >
                      <span>
                        {t(
                          'Xem tất cả kết quả sản phẩm',
                          'View all matching products',
                        )}
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    {visibleProducts.map((product) => {
                      const title =
                        product.translation?.title ||
                        product.title ||
                        t('Trầm hương Thiên Phúc', 'Thien Phuc Agarwood');
                      const range = priceRange(product);
                      return (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={onClose}
                          className="group block"
                        >
                          <div
                            className={`relative aspect-square overflow-hidden mb-2.5 ${styles.cardFrame}`}
                          >
                            {product.images?.[0] ? (
                              <Image
                                src={product.images[0]}
                                alt={title}
                                fill
                                sizes="(max-width: 767px) 44vw, 240px"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div
                                className={`w-full h-full flex items-center justify-center ${styles.muted}`}
                              >
                                <Package size={24} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          {product.category?.translation?.name && (
                            <p
                              className={`text-[11px] uppercase tracking-[0.08em] truncate ${styles.muted}`}
                            >
                              {product.category.translation.name}
                            </p>
                          )}
                          <h3
                            className={`text-sm sm:text-base leading-snug line-clamp-2 transition-colors ${styles.cardTitle}`}
                          >
                            {title}
                          </h3>
                          <p className={`text-xs sm:text-sm mt-1 ${styles.muted}`}>
                            {range.max > range.min ? t('Từ ', 'From ') : ''}
                            {formatVnd(range.min, locale)}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Blog Results */}
              {showPosts && visiblePosts.length > 0 && (
                <section aria-labelledby="search-results-posts">
                  <div
                    className={`flex flex-wrap items-baseline justify-between gap-3 pb-3 mb-5 border-b ${styles.divider}`}
                  >
                    <h2
                      id="search-results-posts"
                      className={`text-xl sm:text-2xl ${styles.sectionHeading}`}
                    >
                      {t('Bài viết thư viện', 'Journal stories')} (
                      {matchedPosts.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigateTo(blogUrl({ search: trimmedQuery }))}
                      className={`inline-flex items-center gap-1 text-xs sm:text-sm font-medium ${styles.accentLink}`}
                    >
                      <span>
                        {t('Xem tất cả bài viết', 'View all stories')}
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                    {visiblePosts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        onClick={onClose}
                        className={`group flex md:flex-col gap-3.5 transition-colors ${styles.postCard}`}
                      >
                        <div
                          className={`relative w-24 h-24 md:w-full md:aspect-video shrink-0 overflow-hidden ${styles.cardFrame}`}
                        >
                          {post.cover_image ? (
                            <Image
                              src={post.cover_image}
                              alt={post.title}
                              fill
                              sizes="(max-width: 767px) 96px, 320px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div
                              className={`w-full h-full flex items-center justify-center ${styles.muted}`}
                            >
                              <BookOpen size={22} aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex flex-col justify-center">
                          <p
                            className={`text-[11px] uppercase tracking-[0.08em] mb-1 ${styles.muted}`}
                          >
                            {blogCategory(post.category, locale)}
                          </p>
                          <h3
                            className={`text-sm sm:text-base leading-snug line-clamp-2 transition-colors ${styles.cardTitle}`}
                          >
                            {post.title}
                          </h3>
                          {post.excerpt && (
                            <p
                              className={`text-xs mt-1 line-clamp-2 ${styles.muted}`}
                            >
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* No Results */}
              {!isSearchingRemote && totalVisibleMatches === 0 && (
                <div className={`p-8 sm:p-10 text-center ${styles.emptyBox}`}>
                  <h2
                    className={`text-xl sm:text-2xl mb-2 ${styles.sectionHeading}`}
                  >
                    {t(
                      `Chưa tìm thấy kết quả cho “${trimmedQuery}”`,
                      `No results for “${trimmedQuery}”`,
                    )}
                  </h2>
                  <p
                    className={`text-sm max-w-lg mx-auto mb-6 ${styles.muted}`}
                  >
                    {t(
                      'Bạn thử gõ từ khóa ngắn hơn (ví dụ: vòng tay, nụ trầm, nhang trầm) hoặc chọn một danh mục bên dưới.',
                      'Try a shorter keyword (such as bracelet, incense, or cones) or pick a category below.',
                    )}
                  </p>

                  {snapshot?.categories && snapshot.categories.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                      {snapshot.categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/products/category/${category.slug}`}
                          onClick={onClose}
                          className={`inline-flex items-center gap-1 min-h-9 px-3.5 text-xs sm:text-sm transition-colors ${styles.chip}`}
                        >
                          <span>
                            {category.translation?.name || category.slug}
                          </span>
                          <ArrowUpRight
                            size={13}
                            className="opacity-60"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setScope('all');
                        inputRef.current?.focus();
                      }}
                      className={`min-h-11 px-5 text-sm font-medium transition-colors ${styles.submitBtn}`}
                    >
                      {t('Xóa từ khóa', 'Clear search')}
                    </button>
                    <Link
                      href={allProductsHref(locale)}
                      onClick={onClose}
                      className={`inline-flex items-center gap-1.5 min-h-11 px-5 text-sm font-medium transition-colors ${styles.chip}`}
                    >
                      <span>
                        {t('Xem tất cả sản phẩm', 'Browse all products')}
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Helper Bar */}
      <div className={`px-4 sm:px-6 py-3 ${styles.footerBg}`}>
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={styles.muted}>
            {t(
              'Nhấn Enter để xem toàn bộ kết quả · ESC để đóng',
              'Press Enter to see all results · ESC to close',
            )}
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/order-lookup"
              onClick={onClose}
              className={`sm:hidden inline-flex items-center gap-1 font-medium ${styles.accentLink}`}
            >
              <span>{t('Tra cứu đơn hàng', 'Track order')}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              onClick={onClose}
              className={`inline-flex items-center gap-1 font-medium ${styles.accentLink}`}
            >
              <span>{t('Cần tư vấn chọn trầm?', 'Need help choosing?')}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

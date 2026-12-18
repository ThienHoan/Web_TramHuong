export interface ProductVariant {
  id?: string;
  name: string;
  price: number;
  stock?: number;
  sku?: string;
}

export interface ProductTranslation {
  locale: string;
  title: string;
  short_description?: string;
  description?: string;
}

export interface Category {
  id: string;
  slug: string;
  is_active?: boolean;
  translation?: {
    name: string;
    description?: string;
  };
  translations?: Array<{
    locale: string;
    name: string;
  }>;
}

export interface Product {
  id: string;
  slug: string;
  title?: string;
  price: number | string;
  discount_percentage?: number;
  discount_start_date?: string | null;
  discount_end_date?: string | null;
  quantity?: number;
  stock?: number;
  is_active?: boolean;
  is_featured?: boolean;
  images?: string[];
  variants?: ProductVariant[];
  rating_average?: number;
  review_count?: number;
  translation?: ProductTranslation;
  translations?: ProductTranslation[];
  category?: Category;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  is_verified: boolean;
  user: {
    full_name: string;
    avatar_url?: string;
  };
}

export interface ProductReviewsResponse {
  data: ProductReview[];
  meta: {
    total: number;
    average: number;
    distribution: Record<number, number>;
  };
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  cover_image?: string;
  category?: string;
  published_at?: string;
  created_at?: string;
}

export interface CreateOrderPayload {
  idempotencyKey: string;
  legalAcceptance: {
    accepted: true;
    version: string;
  };
  items: Array<{
    productId: string;
    quantity: number;
    variantId?: string;
    variantName?: string;
  }>;
  shipping_info: {
    name: string;
    phone: string;
    address: string;
    city: string;
    email?: string;
  };
  paymentMethod: 'cod' | 'sepay';
  voucherCode?: string;
}

export interface CreatedOrder {
  id: string;
  total: number | string;
  status: string;
  payment_status?: string;
  payment_method?: string;
  payment_deadline?: string;
  created_at?: string;
  items?: Array<{
    product_title?: string;
    title?: string;
    variant_name?: string;
    quantity: number;
    price: number | string;
  }>;
}

export const LEGAL_POLICY_VERSION = '2026-12-15';
export const FREE_SHIPPING_THRESHOLD = 300_000;
export const STANDARD_SHIPPING_FEE = 30_000;

export const SHOP_CONTACT = {
  brand: 'Trầm Hương Thiên Phúc',
  phone: '0356176878',
  phoneDisplay: '0356 176 878',
  zaloUrl: 'https://zalo.me/0356176878',
  facebookUrl: 'https://www.facebook.com/hoann.thiens/',
  email: 'Hoan64735@gmail.com',
  address: '153 Lý Thái Tổ, Hương Trà, Thành phố Huế',
};

export const BLOG_CATEGORIES = [
  { id: '', label: 'Tất cả' },
  { id: 'knowledge', label: 'Kiến thức' },
  { id: 'culture', label: 'Văn hóa' },
  { id: 'health', label: 'Đời sống' },
] as const;

export const BANK_INFO = {
  code: process.env.EXPO_PUBLIC_BANK_CODE || 'MB',
  acc: process.env.EXPO_PUBLIC_BANK_ACC || '86668888999968',
  name: process.env.EXPO_PUBLIC_BANK_NAME || 'DAU DOAN HOAN THIEN',
};

const RAW_API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api';
const API_BASE = RAW_API_URL.replace(/\/+$/, '').endsWith('/api')
  ? RAW_API_URL.replace(/\/+$/, '')
  : `${RAW_API_URL.replace(/\/+$/, '')}/api`;

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    const errBody = (await response.json().catch(() => null)) as {
      message?: unknown;
      errors?: unknown;
    } | null;
    const message = Array.isArray(errBody?.message)
      ? errBody.message.join('; ')
      : typeof errBody?.message === 'string'
        ? errBody.message
        : `Lỗi máy chủ (${response.status})`;
    throw new Error(message);
  }

  return (await response.json()) as T;
}

function normalizeProduct(product: Product, locale = 'vi'): Product {
  const translation =
    product.translation ||
    product.translations?.find((t) => t.locale === locale) ||
    product.translations?.[0];

  const category = product.category
    ? {
        ...product.category,
        translation:
          product.category.translation ||
          product.category.translations?.find((t) => t.locale === locale) ||
          product.category.translations?.[0],
      }
    : undefined;

  return {
    ...product,
    stock: product.quantity ?? product.stock ?? 0,
    translation,
    category,
  };
}

export async function fetchProducts(params?: {
  locale?: string;
  search?: string;
  category?: string;
  sort?: string;
  limit?: number;
}): Promise<Product[]> {
  const locale = params?.locale || 'vi';
  const query = new URLSearchParams({ locale });
  if (params?.search) query.set('search', params.search);
  if (params?.category) query.set('category', params.category);
  if (params?.sort) query.set('sort', params.sort);
  if (params?.limit) query.set('limit', String(params.limit));

  const res = await requestJson<Product[] | { data?: Product[] }>(
    `/products?${query.toString()}`,
  );
  const items = Array.isArray(res) ? res : res.data || [];
  return items
    .filter((item) => item.is_active !== false)
    .map((item) => normalizeProduct(item, locale));
}

export async function fetchProductBySlug(
  slug: string,
  locale = 'vi',
): Promise<Product | null> {
  try {
    const data = await requestJson<Product>(
      `/products/${encodeURIComponent(slug)}?locale=${locale}`,
    );
    return data ? normalizeProduct(data, locale) : null;
  } catch {
    return null;
  }
}

export async function fetchProductReviews(
  productId: string,
): Promise<ProductReviewsResponse> {
  try {
    return await requestJson<ProductReviewsResponse>(
      `/reviews/${encodeURIComponent(productId)}`,
    );
  } catch {
    return {
      data: [],
      meta: { total: 0, average: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
    };
  }
}

export async function fetchCategories(locale = 'vi'): Promise<Category[]> {
  const res = await requestJson<Category[] | { data?: Category[] }>(
    `/categories?locale=${locale}&limit=100`,
  );
  const items = Array.isArray(res) ? res : res.data || [];
  return items
    .filter((c) => c.is_active !== false)
    .map((c) => ({
      ...c,
      translation:
        c.translation ||
        c.translations?.find((t) => t.locale === locale) ||
        c.translations?.[0],
    }));
}

export async function fetchPosts(params?: {
  category?: string;
  search?: string;
  limit?: number;
}): Promise<BlogPost[]> {
  const query = new URLSearchParams({ status: 'published' });
  if (params?.category) query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  if (params?.limit) query.set('limit', String(params.limit));

  const res = await requestJson<{ data?: BlogPost[] }>(
    `/posts?${query.toString()}`,
  );
  return (res.data || []).filter((p) => Boolean(p.slug?.trim()));
}

export async function fetchPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    return await requestJson<BlogPost>(`/posts/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<CreatedOrder> {
  return requestJson<CreatedOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getOrderStatus(
  orderId: string,
): Promise<CreatedOrder | null> {
  try {
    return await requestJson<CreatedOrder>(
      `/orders/status/${encodeURIComponent(orderId)}`,
    );
  } catch {
    return null;
  }
}

export async function lookupOrder(
  orderCode: string,
  emailOrPhone: string,
): Promise<CreatedOrder> {
  return requestJson<CreatedOrder>('/orders/lookup', {
    method: 'POST',
    body: JSON.stringify({ orderCode, emailOrPhone }),
  });
}

export function generateUuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function formatVnd(amount: number | string): string {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

export function displayPrice(product: Product): number {
  if (product.variants?.length) {
    return Math.min(...product.variants.map((v) => Number(v.price) || 0));
  }
  return Number(product.price) || 0;
}

export function formatOrderCode(orderId?: string | null): string {
  if (!orderId) return '';
  const hex = orderId.replace(/-/g, '').trim();
  if (/^[0-9a-f]{8,}$/i.test(hex)) {
    return `TP${hex.slice(0, 8).toUpperCase()}`;
  }
  return orderId.trim().toUpperCase();
}

export function sepayQrUrl(orderId: string, amount: number): string {
  const rounded = Math.round(amount);
  const orderCode = formatOrderCode(orderId);
  return `https://qr.sepay.vn/img?bank=${encodeURIComponent(BANK_INFO.code)}&acc=${encodeURIComponent(BANK_INFO.acc)}&template=compact&amount=${rounded}&des=${encodeURIComponent(orderCode)}`;
}

export function blogCategoryLabel(category?: string): string {
  const found = BLOG_CATEGORIES.find((c) => c.id === category);
  return found && found.id ? found.label : 'Thư viện';
}

export function stripHtmlToParagraphs(html = ''): string[] {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function orderStatusLabel(status?: string): string {
  switch (status?.toUpperCase()) {
    case 'PAID':
      return 'Đã thanh toán';
    case 'SHIPPED':
      return 'Đang giao hàng';
    case 'COMPLETED':
      return 'Hoàn tất';
    case 'CANCELED':
      return 'Đã hủy';
    case 'EXPIRED':
      return 'Hết hạn thanh toán';
    default:
      return 'Chờ xác nhận';
  }
}

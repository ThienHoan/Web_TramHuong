import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import Colors from '@/constants/Colors';
import {
  type Product,
  type ProductReviewsResponse,
  SHOP_CONTACT,
  fetchProductBySlug,
  fetchProductReviews,
  formatVnd,
} from '@/lib/api';
import { useCart } from '@/lib/cart';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReviewsResponse | null>(null);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) return;
    void fetchProductBySlug(slug, 'vi').then(async (data) => {
      if (!active) return;
      setProduct(data);
      setLoading(false);
      if (data?.id) {
        const rev = await fetchProductReviews(data.id);
        if (active) setReviews(rev);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy sản phẩm.</Text>
      </View>
    );
  }

  const variants = product.variants || [];
  const activeVariant = variants[selectedVariantIndex];
  const unitPrice = activeVariant
    ? Number(activeVariant.price)
    : Number(product.price);
  const title = product.translation?.title || product.title || 'Trầm hương';
  const photos = product.images?.length ? product.images : [];
  const stock =
    activeVariant?.stock != null ? activeVariant.stock : (product.stock ?? 0);
  const outOfStock = stock <= 0;

  const onPhotoScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActivePhoto(idx);
  };

  const handleAddToCart = () => {
    addItem(product, activeVariant, quantity);
    Alert.alert(
      'Đã thêm vào giỏ',
      `${quantity} × ${title}${activeVariant ? ` (${activeVariant.name})` : ''}`,
      [
        { text: 'Tiếp tục xem', style: 'cancel' },
        { text: 'Xem giỏ hàng', onPress: () => router.push('/(tabs)/two') },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {photos.length > 0 ? (
          <View style={styles.galleryWrap}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onPhotoScroll}
            >
              {photos.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  style={styles.heroImage}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
            {photos.length > 1 && (
              <View style={styles.dotsRow}>
                {photos.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      index === activePhoto && styles.dotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.heroFallback}>
            <Text style={styles.heroFallbackText}>Trầm Hương Thiên Phúc</Text>
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.metaRow}>
            {product.category?.translation?.name ? (
              <Text style={styles.category}>
                {product.category.translation.name}
              </Text>
            ) : null}
            <Text
              style={[
                styles.stockPill,
                outOfStock && styles.stockPillOut,
              ]}
            >
              {outOfStock ? 'Tạm hết hàng' : 'Còn hàng'}
            </Text>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.price}>{formatVnd(unitPrice)}</Text>

          {variants.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Chọn phân loại</Text>
              <View style={styles.variantList}>
                {variants.map((variant, index) => {
                  const selected = index === selectedVariantIndex;
                  return (
                    <Pressable
                      key={`${variant.name}-${index}`}
                      onPress={() => setSelectedVariantIndex(index)}
                      style={[
                        styles.variantChip,
                        selected && styles.variantChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.variantText,
                          selected && styles.variantTextActive,
                        ]}
                      >
                        {variant.name} · {formatVnd(variant.price)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.quantityRow}>
            <Text style={styles.sectionLabel}>Số lượng</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={styles.stepValue}>{quantity}</Text>
              <Pressable
                onPress={() => setQuantity((q) => Math.min(20, q + 1))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          {product.translation?.short_description ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Giới thiệu sản phẩm</Text>
              <Text style={styles.description}>
                {product.translation.short_description}
              </Text>
            </View>
          ) : null}

          <View style={styles.consultCard}>
            <Text style={styles.consultTitle}>Cần tư vấn thêm trước khi mua?</Text>
            <Text style={styles.consultSub}>
              Hỏi Thiên Phúc về mùi hương, kích thước hạt hoặc cách bảo quản.
            </Text>
            <View style={styles.consultActions}>
              <Pressable
                onPress={() => Linking.openURL(`tel:${SHOP_CONTACT.phone}`)}
                style={styles.consultBtn}
              >
                <Text style={styles.consultBtnText}>Gọi {SHOP_CONTACT.phoneDisplay}</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(SHOP_CONTACT.zaloUrl)}
                style={styles.consultBtn}
              >
                <Text style={styles.consultBtnText}>Chat Zalo</Text>
              </Pressable>
            </View>
          </View>

          {reviews && reviews.meta.total > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                Đánh giá từ khách hàng ({reviews.meta.average.toFixed(1)} ★ ·{' '}
                {reviews.meta.total})
              </Text>
              <View style={styles.reviewList}>
                {reviews.data.slice(0, 5).map((rev) => (
                  <View key={rev.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewAuthor}>{rev.user.full_name}</Text>
                      <Text style={styles.reviewStars}>
                        {'★'.repeat(Math.max(1, Math.min(5, rev.rating)))}
                      </Text>
                    </View>
                    <Text style={styles.reviewComment}>{rev.comment}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafe}>
        <View style={styles.footer}>
          <View>
            <Text style={styles.footerLabel}>Tạm tính</Text>
            <Text style={styles.footerPrice}>
              {formatVnd(unitPrice * quantity)}
            </Text>
          </View>
          <Pressable
            onPress={handleAddToCart}
            disabled={outOfStock}
            style={[styles.addBtn, outOfStock && styles.addBtnDisabled]}
          >
            <Text style={styles.addBtnText}>
              {outOfStock ? 'Tạm hết hàng' : 'Thêm vào giỏ hàng'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brand.paper,
  },
  errorText: {
    fontSize: 16,
    color: Colors.brand.muted,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  galleryWrap: {
    position: 'relative',
    backgroundColor: Colors.brand.warm,
  },
  heroImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    backgroundColor: Colors.brand.warm,
  },
  heroFallback: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.75,
    backgroundColor: Colors.brand.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFallbackText: {
    fontSize: 14,
    color: Colors.brand.muted,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 253, 248, 0.55)',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#fffdf8',
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  category: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: Colors.brand.accent,
    fontWeight: '600',
  },
  stockPill: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.brand.primary,
    backgroundColor: '#e6ede8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  stockPillOut: {
    color: '#9b3d30',
    backgroundColor: '#f7e5e2',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.brand.ink,
    lineHeight: 29,
  },
  price: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.brand.primary,
  },
  section: {
    marginTop: 12,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.brand.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  variantList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  variantChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    backgroundColor: Colors.brand.card,
  },
  variantChipActive: {
    backgroundColor: Colors.brand.primary,
    borderColor: Colors.brand.primary,
  },
  variantText: {
    fontSize: 14,
    color: Colors.brand.ink,
  },
  variantTextActive: {
    color: '#fffdf8',
    fontWeight: '600',
  },
  quantityRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.brand.border,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    backgroundColor: Colors.brand.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.brand.ink,
    minWidth: 22,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: Colors.brand.ink,
    lineHeight: 23,
  },
  consultCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.brand.warm,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    gap: 6,
  },
  consultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  consultSub: {
    fontSize: 13,
    color: Colors.brand.muted,
    lineHeight: 18,
  },
  consultActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  consultBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.brand.card,
    borderWidth: 1,
    borderColor: Colors.brand.primary,
    alignItems: 'center',
  },
  consultBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.brand.primary,
  },
  reviewList: {
    gap: 8,
  },
  reviewCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.brand.card,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    gap: 4,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  reviewStars: {
    fontSize: 13,
    color: Colors.brand.accent,
  },
  reviewComment: {
    fontSize: 14,
    color: Colors.brand.ink,
    lineHeight: 20,
  },
  footerSafe: {
    backgroundColor: Colors.brand.card,
    borderTopWidth: 1,
    borderTopColor: Colors.brand.border,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  footerLabel: {
    fontSize: 12,
    color: Colors.brand.muted,
  },
  footerPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  addBtn: {
    flex: 1,
    backgroundColor: Colors.brand.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnDisabled: {
    backgroundColor: '#a6a095',
  },
  addBtnText: {
    color: '#fffdf8',
    fontSize: 15,
    fontWeight: '600',
  },
});

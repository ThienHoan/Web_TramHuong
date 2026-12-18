import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import Colors from '@/constants/Colors';
import {
  type Category,
  type Product,
  displayPrice,
  fetchCategories,
  fetchProducts,
  formatVnd,
} from '@/lib/api';

const HORIZONTAL_PADDING = 16;
const COLUMN_GAP = 12;
const CARD_WIDTH =
  (Dimensions.get('window').width - HORIZONTAL_PADDING * 2 - COLUMN_GAP) / 2;

export default function ShopScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoading(true);
      setError(null);
      try {
        const [prodList, catList] = await Promise.all([
          fetchProducts({
            locale: 'vi',
            category: selectedCategory || undefined,
            search: search.trim() || undefined,
            limit: 40,
          }),
          categories.length
            ? Promise.resolve(categories)
            : fetchCategories('vi'),
        ]);
        setProducts(prodList);
        if (!categories.length) setCategories(catList);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Không kết nối được tới máy chủ API.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedCategory, search, categories],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCatalog();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadCatalog]);

  const onRefresh = () => {
    setRefreshing(true);
    void loadCatalog({ silent: true });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.searchWrap}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={17}
            tintColor={Colors.brand.muted}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Tìm vòng tay, nụ trầm, nhang…"
            placeholderTextColor={Colors.brand.muted}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={styles.searchInput}
          />
        </View>

        {categories.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
            style={styles.categoryScroll}
          >
            <Pressable
              onPress={() => setSelectedCategory('')}
              style={[styles.chip, !selectedCategory && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  !selectedCategory && styles.chipTextActive,
                ]}
              >
                Tất cả
              </Text>
            </Pressable>
            {categories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(active ? '' : cat.slug)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {cat.translation?.name || cat.slug}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {loading && products.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
          <Text style={styles.stateText}>Đang tải sản phẩm…</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>Chưa kết nối được API</Text>
          <Text style={styles.stateText}>
            Kiểm tra backend `apps/api` đang chạy (cổng 4000) hoặc cấu hình
            `EXPO_PUBLIC_API_URL` trong `apps/mobile/.env`.
          </Text>
          <Pressable onPress={() => loadCatalog()} style={styles.retryButton}>
            <Text style={styles.retryText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.resultCount}>
                {products.length} sản phẩm
              </Text>
              {(selectedCategory || search.trim()) ? (
                <Pressable
                  onPress={() => {
                    setSelectedCategory('');
                    setSearch('');
                  }}
                >
                  <Text style={styles.clearFilterText}>Xóa lọc</Text>
                </Pressable>
              ) : null}
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.brand.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Text style={styles.errorTitle}>Không tìm thấy sản phẩm</Text>
              <Text style={styles.stateText}>
                Thử từ khóa khác hoặc chọn "Tất cả" để xem toàn bộ sản phẩm.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const title =
              item.translation?.title || item.title || 'Trầm hương';
            const price = displayPrice(item);
            const hasVariants = (item.variants?.length || 0) > 1;
            const outOfStock =
              !item.variants?.length && (item.stock ?? 0) <= 0;

            return (
              <Link
                href={{
                  pathname: '/product/[slug]',
                  params: { slug: item.slug },
                }}
                asChild
              >
                <Pressable style={styles.card}>
                  <View style={styles.imageWrap}>
                    {item.images?.[0] ? (
                      <Image
                        source={{ uri: item.images[0] }}
                        style={styles.image}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.imageFallback}>
                        <Text style={styles.fallbackText}>Thiên Phúc</Text>
                      </View>
                    )}
                    {outOfStock && (
                      <View style={styles.stockBadge}>
                        <Text style={styles.stockBadgeText}>Tạm hết</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.cardBody}>
                    {item.category?.translation?.name ? (
                      <Text style={styles.cardCategory} numberOfLines={1}>
                        {item.category.translation.name}
                      </Text>
                    ) : null}
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {title}
                    </Text>
                    <Text style={styles.cardPrice}>
                      {hasVariants ? 'Từ ' : ''}
                      {formatVnd(price)}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  topSection: {
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.brand.border,
    backgroundColor: Colors.brand.paper,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: HORIZONTAL_PADDING,
    height: 44,
    backgroundColor: Colors.brand.card,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: Colors.brand.ink,
  },
  categoryScroll: {
    flexGrow: 0,
    marginTop: 10,
  },
  categoryRow: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 6,
    gap: 8,
  },
  chip: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    backgroundColor: Colors.brand.card,
  },
  chipActive: {
    backgroundColor: Colors.brand.primary,
    borderColor: Colors.brand.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  chipTextActive: {
    color: '#fffdf8',
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultCount: {
    fontSize: 13,
    color: Colors.brand.muted,
    fontWeight: '500',
  },
  clearFilterText: {
    fontSize: 13,
    color: Colors.brand.primary,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 12,
  },
  row: {
    gap: COLUMN_GAP,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.brand.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    overflow: 'hidden',
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: Colors.brand.warm,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontSize: 12,
    color: Colors.brand.muted,
  },
  stockBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(48, 46, 40, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockBadgeText: {
    color: '#fffdf8',
    fontSize: 11,
    fontWeight: '600',
  },
  cardBody: {
    padding: 12,
    gap: 4,
  },
  cardCategory: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: Colors.brand.accent,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.ink,
    lineHeight: 19,
    minHeight: 38,
  },
  cardPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.brand.primary,
    marginTop: 2,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  stateText: {
    fontSize: 14,
    color: Colors.brand.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 6,
    backgroundColor: Colors.brand.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: '#fffdf8',
    fontSize: 14,
    fontWeight: '600',
  },
});

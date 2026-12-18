import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';

import Colors from '@/constants/Colors';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShipping,
  formatVnd,
} from '@/lib/api';
import { useCart } from '@/lib/cart';

export default function CartScreen() {
  const router = useRouter();
  const { items, total, updateQuantity, removeItem, clear } = useCart();

  const shippingFee = calculateShipping(total);
  const grandTotal = total + shippingFee;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const freeShipProgress = Math.min(1, total / FREE_SHIPPING_THRESHOLD);

  if (items.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
        <Text style={styles.emptySubtitle}>
          Chọn sản phẩm trầm hương yêu thích để bắt đầu đơn hàng.
        </Text>
        <Link href="/(tabs)" asChild>
          <Pressable style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Khám phá sản phẩm</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.shippingBanner}>
        <Text style={styles.shippingBannerText}>
          {remainingForFreeShip > 0
            ? `Mua thêm ${formatVnd(remainingForFreeShip)} để được miễn phí vận chuyển`
            : 'Đơn hàng của bạn được miễn phí vận chuyển'}
        </Text>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(freeShipProgress * 100)}%` },
            ]}
          />
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.thumbWrap}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.thumb} />
              ) : null}
            </View>
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              {item.variantName ? (
                <Text style={styles.variant}>{item.variantName}</Text>
              ) : null}
              <Text style={styles.price}>{formatVnd(item.price)}</Text>
              <View style={styles.controls}>
                <Pressable
                  onPress={() => updateQuantity(item.key, item.quantity - 1)}
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>−</Text>
                </Pressable>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <Pressable
                  onPress={() => updateQuantity(item.key, item.quantity + 1)}
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>+</Text>
                </Pressable>
                <Pressable
                  onPress={() => removeItem(item.key)}
                  style={styles.removeBtn}
                >
                  <Text style={styles.removeText}>Xóa</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tạm tính</Text>
          <Text style={styles.summaryValue}>{formatVnd(total)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
          <Text style={styles.summaryValue}>
            {shippingFee === 0 ? 'Miễn phí' : formatVnd(shippingFee)}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalDivider]}>
          <Text style={styles.totalLabel}>Tổng cộng</Text>
          <Text style={styles.totalValue}>{formatVnd(grandTotal)}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={clear} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Xóa hết</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/checkout')}
            style={styles.checkoutBtn}
          >
            <Text style={styles.primaryBtnText}>Tiến hành thanh toán</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  emptyWrap: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.brand.muted,
    textAlign: 'center',
    marginBottom: 8,
  },
  shippingBanner: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.brand.warm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.brand.border,
    gap: 8,
  },
  shippingBannerText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    backgroundColor: Colors.brand.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.brand.primary,
    borderRadius: 999,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: Colors.brand.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.brand.border,
  },
  thumbWrap: {
    width: 82,
    height: 98,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.brand.warm,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.brand.ink,
    lineHeight: 20,
  },
  variant: {
    fontSize: 12,
    color: Colors.brand.muted,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.brand.primary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brand.paper,
  },
  qtyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.brand.ink,
    minWidth: 20,
    textAlign: 'center',
  },
  removeBtn: {
    marginLeft: 'auto',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#9b3d30',
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    backgroundColor: Colors.brand.card,
    borderTopWidth: 1,
    borderTopColor: Colors.brand.border,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.brand.muted,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  totalDivider: {
    paddingTop: 8,
    marginTop: 2,
    borderTopWidth: 1,
    borderTopColor: Colors.brand.border,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  totalValue: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.brand.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  clearBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
  checkoutBtn: {
    flex: 1,
    backgroundColor: Colors.brand.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: Colors.brand.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#fffdf8',
    fontSize: 15,
    fontWeight: '600',
  },
});

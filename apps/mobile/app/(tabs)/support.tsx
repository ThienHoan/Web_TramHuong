import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import {
  type CreatedOrder,
  SHOP_CONTACT,
  formatOrderCode,
  formatVnd,
  lookupOrder,
  orderStatusLabel,
} from '@/lib/api';

export default function SupportScreen() {
  const [orderCode, setOrderCode] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [foundOrder, setFoundOrder] = useState<CreatedOrder | null>(null);

  const handleLookup = async () => {
    if (!orderCode.trim() || !contact.trim()) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập mã đơn hàng và số điện thoại hoặc email đã đặt.',
      );
      return;
    }

    setLoading(true);
    try {
      const result = await lookupOrder(orderCode.trim(), contact.trim());
      setFoundOrder(result);
    } catch (err) {
      setFoundOrder(null);
      Alert.alert(
        'Không tìm thấy đơn hàng',
        err instanceof Error
          ? err.message
          : 'Kiểm tra lại mã đơn và số điện thoại/email.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.eyebrow}>TRA CỨU ĐƠN HÀNG</Text>
          <Text style={styles.title}>Kiểm tra trạng thái đơn</Text>
          <Text style={styles.subtitle}>
            Nhập mã đơn hàng và số điện thoại hoặc email dùng lúc đặt hàng.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Mã đơn hàng</Text>
            <TextInput
              value={orderCode}
              onChangeText={setOrderCode}
              placeholder="Ví dụ: TP3F8A12C9"
              placeholderTextColor={Colors.brand.muted}
              autoCapitalize="characters"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Số điện thoại hoặc Email</Text>
            <TextInput
              value={contact}
              onChangeText={setContact}
              placeholder="0912 345 678"
              placeholderTextColor={Colors.brand.muted}
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <Pressable
            onPress={handleLookup}
            disabled={loading}
            style={styles.primaryBtn}
          >
            {loading ? (
              <ActivityIndicator color="#fffdf8" />
            ) : (
              <Text style={styles.primaryBtnText}>Tra cứu đơn hàng</Text>
            )}
          </Pressable>

          {foundOrder && (
            <View style={styles.resultBox}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Mã đơn</Text>
                <Text style={styles.resultValue}>
                  {formatOrderCode(foundOrder.id)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Trạng thái</Text>
                <Text style={styles.resultBadge}>
                  {orderStatusLabel(foundOrder.status)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Tổng tiền</Text>
                <Text style={styles.resultValue}>
                  {formatVnd(foundOrder.total)}
                </Text>
              </View>
              {foundOrder.payment_status ? (
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Thanh toán</Text>
                  <Text style={styles.resultValue}>
                    {foundOrder.payment_status === 'paid'
                      ? 'Đã nhận tiền'
                      : 'Chưa thanh toán'}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.eyebrow}>HỖ TRỢ KHÁCH HÀNG</Text>
          <Text style={styles.title}>{SHOP_CONTACT.brand}</Text>
          <Text style={styles.subtitle}>
            Cửa hàng: {SHOP_CONTACT.address}
          </Text>

          <View style={styles.contactButtons}>
            <Pressable
              onPress={() => Linking.openURL(`tel:${SHOP_CONTACT.phone}`)}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                Gọi tư vấn · {SHOP_CONTACT.phoneDisplay}
              </Text>
            </Pressable>

            <View style={styles.secondaryRow}>
              <Pressable
                onPress={() => Linking.openURL(SHOP_CONTACT.zaloUrl)}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Chat Zalo</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(SHOP_CONTACT.facebookUrl)}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Facebook</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: Colors.brand.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    padding: 16,
    gap: 10,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.brand.accent,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.brand.muted,
    lineHeight: 19,
  },
  field: {
    gap: 6,
    marginTop: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    borderRadius: 10,
    backgroundColor: Colors.brand.paper,
    paddingHorizontal: 12,
    fontSize: 15,
    color: Colors.brand.ink,
  },
  primaryBtn: {
    marginTop: 4,
    backgroundColor: Colors.brand.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fffdf8',
    fontSize: 15,
    fontWeight: '600',
  },
  contactButtons: {
    gap: 10,
    marginTop: 4,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.brand.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: Colors.brand.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  resultBox: {
    marginTop: 6,
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.brand.paper,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    gap: 8,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 13,
    color: Colors.brand.muted,
  },
  resultBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.brand.primary,
  },
  resultValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
});

import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import Colors from '@/constants/Colors';
import {
  BANK_INFO,
  type CreatedOrder,
  LEGAL_POLICY_VERSION,
  calculateShipping,
  createOrder,
  formatOrderCode,
  formatVnd,
  generateUuidV4,
  getOrderStatus,
  sepayQrUrl,
} from '@/lib/api';
import { useCart } from '@/lib/cart';

type Step = 'form' | 'payment' | 'success';

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, total, clear } = useCart();

  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'sepay'>('sepay');
  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const idempotencyKeyRef = useRef<string>(generateUuidV4());

  const shippingFee = calculateShipping(total);
  const grandTotal = total + shippingFee;

  // Poll payment status while waiting on SePay QR screen
  useEffect(() => {
    if (step !== 'payment' || !order?.id) return;
    let active = true;
    const interval = setInterval(() => {
      void getOrderStatus(order.id).then((latest) => {
        if (!active || !latest) return;
        setOrder((prev) => (prev ? { ...prev, ...latest } : latest));
        if (latest.payment_status === 'paid') {
          setStep('success');
        }
      });
    }, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [step, order?.id]);

  const handleSubmit = async () => {
    if (!items.length) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng chọn sản phẩm trước khi đặt.');
      return;
    }
    if (!name.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập đầy đủ họ tên, số điện thoại, tỉnh/thành phố và địa chỉ.',
      );
      return;
    }
    if (!agreed) {
      Alert.alert(
        'Xác nhận điều khoản',
        'Vui lòng đồng ý với điều khoản giao dịch trước khi đặt hàng.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
        idempotencyKey: idempotencyKeyRef.current,
        legalAcceptance: {
          accepted: true,
          version: LEGAL_POLICY_VERSION,
        },
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          ...(item.variantId ? { variantId: item.variantId } : {}),
          ...(item.variantName ? { variantName: item.variantName } : {}),
        })),
        shipping_info: {
          name: name.trim(),
          phone: phone.trim(),
          city: city.trim(),
          address: address.trim(),
          ...(email.trim() ? { email: email.trim() } : {}),
        },
        paymentMethod,
      });

      setOrder(created);
      clear();
      idempotencyKeyRef.current = generateUuidV4();
      setStep(paymentMethod === 'sepay' ? 'payment' : 'success');
    } catch (err) {
      Alert.alert(
        'Không thể đặt hàng',
        err instanceof Error
          ? err.message
          : 'Vui lòng kiểm tra kết nối và thử lại.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareTransferInfo = async () => {
    if (!order) return;
    const amount = Math.round(Number(order.total ?? grandTotal));
    const orderCode = formatOrderCode(order.id);
    await Share.share({
      message: [
        `Chuyển khoản đơn hàng Thiên Phúc`,
        `Ngân hàng: ${BANK_INFO.code}`,
        `Số tài khoản: ${BANK_INFO.acc}`,
        `Chủ tài khoản: ${BANK_INFO.name}`,
        `Số tiền: ${formatVnd(amount)}`,
        `Nội dung CK: ${orderCode}`,
      ].join('\n'),
    });
  };

  const handleCheckPaymentNow = async () => {
    if (!order?.id) return;
    const latest = await getOrderStatus(order.id);
    if (latest?.payment_status === 'paid') {
      setOrder((prev) => (prev ? { ...prev, ...latest } : latest));
      setStep('success');
      return;
    }
    Alert.alert(
      'Đang chờ xác nhận',
      'Hệ thống chưa nhận được tín hiệu chuyển khoản. Trang sẽ tự cập nhật ngay khi ngân hàng xác nhận.',
    );
  };

  if (step === 'payment' && order) {
    const amount = Math.round(Number(order.total ?? grandTotal));
    const orderCode = formatOrderCode(order.id);
    const qrUri = sepayQrUrl(order.id, amount);

    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.centeredContent}
      >
        <View style={styles.card}>
          <Text style={styles.eyebrow}>CHUYỂN KHOẢN SEPAY</Text>
          <Text style={styles.heading}>Quét mã QR để thanh toán</Text>
          <Text style={styles.subtext}>
            Mở ứng dụng ngân hàng và quét mã bên dưới. Số tiền và nội dung đã
            được điền sẵn để đơn tự động xác nhận.
          </Text>

          <View style={styles.qrFrame}>
            <Image
              source={{ uri: qrUri }}
              style={styles.qrImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.infoTable}>
            <InfoRow label="Ngân hàng" value={BANK_INFO.code} />
            <InfoRow label="Số tài khoản" value={BANK_INFO.acc} />
            <InfoRow label="Chủ tài khoản" value={BANK_INFO.name} />
            <InfoRow label="Số tiền" value={formatVnd(amount)} highlight />
            <InfoRow label="Nội dung CK" value={orderCode} highlight />
          </View>

          <Pressable
            onPress={handleShareTransferInfo}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>
              Sao chép / Chia sẻ thông tin CK
            </Text>
          </Pressable>

          <Pressable
            onPress={handleCheckPaymentNow}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Tôi đã chuyển khoản</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  if (step === 'success' && order) {
    return (
      <View style={styles.successWrap}>
        <View style={styles.successCard}>
          <Text style={styles.eyebrow}>HOÀN TẤT ĐƠN HÀNG</Text>
          <Text style={styles.heading}>Cảm ơn bạn đã đặt hàng!</Text>
          <Text style={styles.subtext}>
            {paymentMethod === 'sepay'
              ? 'Thanh toán của bạn đã được xác nhận. Thiên Phúc đang chuẩn bị đơn hàng.'
              : 'Đơn hàng COD đã được tiếp nhận. Cửa hàng sẽ liên hệ xác nhận và giao hàng sớm nhất.'}
          </Text>

          <View style={styles.infoTable}>
            <InfoRow label="Mã đơn hàng" value={formatOrderCode(order.id)} highlight />
            <InfoRow
              label="Tổng thanh toán"
              value={formatVnd(Number(order.total ?? grandTotal))}
              highlight
            />
          </View>

          <Pressable
            onPress={() => router.replace('/(tabs)')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Tiếp tục mua sắm</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thông tin nhận hàng</Text>

          <Field
            label="Họ và tên *"
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Văn A"
          />
          <Field
            label="Số điện thoại *"
            value={phone}
            onChangeText={setPhone}
            placeholder="0912 345 678"
            keyboardType="phone-pad"
          />
          <Field
            label="Email nhận xác nhận (tuỳ chọn)"
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Tỉnh / Thành phố *"
            value={city}
            onChangeText={setCity}
            placeholder="Thừa Thiên Huế"
          />
          <Field
            label="Địa chỉ cụ thể *"
            value={address}
            onChangeText={setAddress}
            placeholder="Số nhà, tên đường, phường/xã"
            multiline
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>

          <Pressable
            onPress={() => setPaymentMethod('sepay')}
            style={[
              styles.methodOption,
              paymentMethod === 'sepay' && styles.methodOptionActive,
            ]}
          >
            <View style={styles.radioOuter}>
              {paymentMethod === 'sepay' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.methodCopy}>
              <Text style={styles.methodTitle}>
                Chuyển khoản ngân hàng · SePay QR
              </Text>
              <Text style={styles.methodDesc}>
                Quét mã VietQR xác nhận tự động trong vài giây.
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setPaymentMethod('cod')}
            style={[
              styles.methodOption,
              paymentMethod === 'cod' && styles.methodOptionActive,
            ]}
          >
            <View style={styles.radioOuter}>
              {paymentMethod === 'cod' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.methodCopy}>
              <Text style={styles.methodTitle}>Thanh toán khi nhận hàng (COD)</Text>
              <Text style={styles.methodDesc}>
                Trả tiền mặt cho nhân viên giao hàng khi nhận đơn.
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Sản phẩm ({items.reduce((s, i) => s + i.quantity, 0)} món)
            </Text>
            <Text style={styles.summaryValue}>{formatVnd(total)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
            <Text style={styles.summaryValue}>
              {shippingFee === 0 ? 'Miễn phí' : formatVnd(shippingFee)}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalDivider]}>
            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
            <Text style={styles.totalValue}>{formatVnd(grandTotal)}</Text>
          </View>

          <View style={styles.consentRow}>
            <Switch
              value={agreed}
              onValueChange={setAgreed}
              trackColor={{ false: Colors.brand.border, true: Colors.brand.primary }}
            />
            <Text style={styles.consentText}>
              Tôi đồng ý với điều khoản giao dịch và chính sách bảo mật của
              Thiên Phúc.
            </Text>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafe}>
        <View style={styles.footer}>
          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.primaryBtn, submitting && styles.btnDisabled]}
          >
            {submitting ? (
              <ActivityIndicator color="#fffdf8" />
            ) : (
              <Text style={styles.primaryBtnText}>
                Đặt hàng · {formatVnd(grandTotal)}
              </Text>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  multiline,
  ...props
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor={Colors.brand.muted}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

function InfoRow({
  label,
  value,
  highlight,
  mono,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  mono?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text
        selectable
        style={[
          styles.infoValue,
          highlight && styles.infoValueHighlight,
          mono && styles.infoValueMono,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  formContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  centeredContent: {
    padding: 16,
    paddingBottom: 32,
  },
  successWrap: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
    justifyContent: 'center',
    padding: 16,
  },
  successCard: {
    backgroundColor: Colors.brand.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    padding: 20,
    gap: 14,
  },
  card: {
    backgroundColor: Colors.brand.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    padding: 16,
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: Colors.brand.accent,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  subtext: {
    fontSize: 14,
    color: Colors.brand.muted,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.brand.ink,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    borderRadius: 10,
    backgroundColor: Colors.brand.paper,
    paddingHorizontal: 12,
    fontSize: 15,
    color: Colors.brand.ink,
  },
  inputMultiline: {
    minHeight: 72,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    backgroundColor: Colors.brand.paper,
  },
  methodOptionActive: {
    borderColor: Colors.brand.primary,
    backgroundColor: '#eef3ef',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.brand.primary,
  },
  methodCopy: {
    flex: 1,
    gap: 3,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
  methodDesc: {
    fontSize: 12,
    color: Colors.brand.muted,
    lineHeight: 17,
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
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 6,
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    color: Colors.brand.muted,
    lineHeight: 17,
  },
  qrFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.brand.border,
  },
  qrImage: {
    width: 220,
    height: 220,
  },
  infoTable: {
    borderWidth: 1,
    borderColor: Colors.brand.border,
    borderRadius: 12,
    backgroundColor: Colors.brand.paper,
    paddingHorizontal: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.brand.border,
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.brand.muted,
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.ink,
  },
  infoValueHighlight: {
    fontSize: 16,
    color: Colors.brand.primary,
    fontWeight: '700',
  },
  infoValueMono: {
    fontSize: 12,
  },
  footerSafe: {
    backgroundColor: Colors.brand.card,
    borderTopWidth: 1,
    borderTopColor: Colors.brand.border,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryBtn: {
    backgroundColor: Colors.brand.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.7,
  },
  primaryBtnText: {
    color: '#fffdf8',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.brand.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: Colors.brand.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});

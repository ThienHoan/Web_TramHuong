'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Check, CircleCheck, Copy } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { useAuth } from '@/components/providers/AuthProvider';
import { getOrder, setAccessToken } from '@/lib/api-client';
import ProductImage from '@/components/ui/ProductImage';
import { PurchaseCapture } from '@/components/analytics/PurchaseCapture';
import { ShopFooter, ShopHeader } from '@/components/layout/ShopChrome';
import { SHOP_CONTACT } from '@/lib/legal';
import { CONTACT_CHANNELS } from '@/lib/contact-channels';
import '@/components/shop/shop.css';

const ZALO_URL = CONTACT_CHANNELS.find((channel) => channel.label === 'Zalo')?.href;
import { useBilingual } from '@/hooks/useBilingual';
import { useCurrency } from '@/hooks/useCurrency';
import { formatOrderCode } from '@/lib/commerce';
import { useSeasonalTheme } from '@/hooks/useSeasonalTheme';
import { OrderCelebration, OrderSuccessSeal } from '@/components/checkout/OrderCelebration';

type LineItem = { title: string; image?: string; quantity: number; price: number | string; variant_name?: string | null };
type PlacedOrder = {
    items?: LineItem[];
    total: number;
    voucher_code?: string | null;
    voucher_discount_amount?: number | null;
    shipping_info?: { shipping_fee?: number; delivery_method?: string } | null;
};

export default function CheckoutSuccessPage() {
    const { en, t } = useBilingual();
    const seasonalTheme = useSeasonalTheme();
    const { formatPrice } = useCurrency();
    const searchParams = useSearchParams();
    const router = useRouter();
    const orderId = searchParams.get('id');
    const { session } = useAuth();
    const [order, setOrder] = useState<PlacedOrder | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!orderId) { router.push('/'); return; }
        if (session?.access_token) {
            setAccessToken(session.access_token);
            getOrder(orderId).then((data) => setOrder(data as unknown as PlacedOrder)).catch(() => undefined);
        }
    }, [orderId, router, session]);

    const orderCode = formatOrderCode(orderId);
    const copyId = async () => {
        if (!orderCode) return;
        try {
            await navigator.clipboard.writeText(orderCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error(t('Không sao chép được, bạn vui lòng ghi lại thủ công.', 'Could not copy. Please note it down.'));
        }
    };

    if (!orderId) return null;

    const shippingFee = Number(order?.shipping_info?.shipping_fee ?? 0);
    const voucher = Number(order?.voucher_discount_amount ?? 0);
    const pickup = order?.shipping_info?.delivery_method === 'pickup';

    return (
        <div className="atelier-page flex min-h-screen flex-col bg-trad-bg-light font-display">
            <OrderCelebration />
            <PurchaseCapture orderId={orderId} />
            <ShopHeader />
            <main className="shop-page">
                <div className="shop-panel flex flex-col gap-6">
                    <div className="text-center">
                        <OrderSuccessSeal />
                        <h1 className="shop-title">{t('Đặt hàng thành công', 'Thank you for your order')}</h1>
                        <p className="shop-lede">{t('Thiên Phúc đã nhận đơn và sẽ liên hệ khi đơn được gửi đi.', 'Thiên Phúc has received your order and will let you know when it ships.')}</p>
                        {seasonalTheme.name !== 'default' && (
                            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-trad-border-warm bg-trad-bg-warm px-4 py-1.5 text-xs font-medium text-trad-primary">
                                <span aria-hidden="true">✦</span>
                                <span>{seasonalTheme.label[en ? 'en' : 'vi']} · {seasonalTheme.bannerText[en ? 'en' : 'vi']}</span>
                            </p>
                        )}
                    </div>

                    <section className="shop-card">
                        <p className="shop-hint">{t('Mã đơn hàng', 'Order code')}</p>
                        <p className="mb-3 text-base">{t('Hãy lưu mã đơn hoặc chụp màn hình để tra cứu. Nếu không nhập email, đây là nơi nhận mã đơn của bạn.', 'Save this code or take a screenshot to track your order. Without an email, this page is where you receive your order code.')}</p>
                        <div className="mt-1 flex items-center justify-between gap-3">
                            <p className="min-w-0 break-all font-mono text-xl font-semibold tracking-wide">{orderCode}</p>
                            <button type="button" onClick={copyId} className="shop-btn shop-btn-secondary shrink-0 !min-h-11 !px-3" aria-label={t('Sao chép mã đơn hàng', 'Copy order code')}>
                                {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                                <span className="text-sm">{copied ? t('Đã chép', 'Copied') : t('Sao chép', 'Copy')}</span>
                            </button>
                        </div>
                        {!session && <p className="shop-hint mt-3">{t('Bạn đặt hàng không cần tài khoản, hãy lưu mã này để tra cứu đơn sau.', 'You checked out without an account, so please keep this code to track your order.')}</p>}
                    </section>

                    <section className="shop-card" aria-labelledby="next-steps-heading">
                        <h2 id="next-steps-heading" className="type-h4 mb-4">{t('Tiếp theo sẽ thế nào', 'What happens next')}</h2>
                        <ol className="order-next-steps">
                            {(pickup
                                ? [
                                    [t('Cửa hàng xác nhận đơn', 'We confirm your order'), t('Trong 24 giờ làm việc, qua điện thoại, Zalo hoặc email.', 'Within 24 business hours, by phone, Zalo or email.')],
                                    [t('Chuẩn bị hàng', 'We prepare your items'), t('Cửa hàng báo khi hàng sẵn sàng để bạn đến lấy.', 'We let you know when your order is ready to collect.')],
                                    [t('Nhận tại cửa hàng', 'Collect in store'), t(`${SHOP_CONTACT.address}, 08:00–21:00 mỗi ngày. Mang theo mã đơn.`, `${SHOP_CONTACT.address}, 08:00–21:00 daily. Bring your order code.`)],
                                ]
                                : [
                                    [t('Cửa hàng xác nhận đơn', 'We confirm your order'), t('Trong 24 giờ làm việc, qua điện thoại, Zalo hoặc email.', 'Within 24 business hours, by phone, Zalo or email.')],
                                    [t('Đóng gói và gửi hàng', 'We pack and ship'), t('Chuẩn bị trong 1–2 ngày làm việc, gửi qua GHN.', 'Prepared within 1–2 business days and shipped via GHN.')],
                                    [t('Nhận hàng', 'Delivery'), t('Dự kiến 2–5 ngày tùy khu vực. Bạn được xem hàng khi nhận.', 'Usually 2–5 days depending on the area. You may inspect the goods on delivery.')],
                                ]
                            ).map(([title, body], index) => (
                                <li key={title}>
                                    <span aria-hidden="true">{index + 1}</span>
                                    <div>
                                        <p className="font-medium">{title}</p>
                                        <p className="shop-hint">{body}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>

                    {order?.items && order.items.length > 0 && (
                        <section className="shop-card flex flex-col gap-4">
                            <h2 className="type-h4">{t('Sản phẩm đã đặt', 'Your items')}</h2>
                            <ul className="flex flex-col gap-3">
                                {order.items.map((item, index) => (
                                    <li key={`${item.title}-${index}`} className="flex items-center gap-3">
                                        <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-trad-bg-warm">
                                            <ProductImage src={item.image} alt="" className="h-full w-full object-cover" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[15px]">{item.title}</p>
                                            <p className="shop-hint">{item.variant_name ? `${item.variant_name} · ` : ''}× {item.quantity}</p>
                                        </div>
                                        <span className="text-sm">{formatPrice(Number(item.price))}</span>
                                    </li>
                                ))}
                            </ul>
                            <dl className="shop-rows border-t border-trad-border-warm pt-4">
                                {voucher > 0 && <div><dt>{t('Mã giảm giá', 'Voucher')}{order.voucher_code ? ` (${order.voucher_code})` : ''}</dt><dd>-{formatPrice(voucher)}</dd></div>}
                                <div><dt>{t('Phí vận chuyển', 'Shipping')}</dt><dd>{pickup ? t('Nhận tại cửa hàng', 'Store pickup') : shippingFee > 0 ? formatPrice(shippingFee) : t('Miễn phí', 'Free')}</dd></div>
                                <div className="shop-total"><dt className="!text-trad-text-main">{t('Tổng cộng', 'Total')}</dt><dd>{formatPrice(order.total)}</dd></div>
                            </dl>
                        </section>
                    )}

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link href={session ? `/account/orders/${orderId}` : `/order-lookup?code=${orderId}`} className="shop-btn flex-1">
                            {session ? t('Xem đơn hàng', 'View order') : t('Tra cứu đơn hàng', 'Track order')}
                        </Link>
                        <Link href="/products" className="shop-btn shop-btn-secondary flex-1">{t('Tiếp tục mua sắm', 'Keep shopping')}</Link>
                    </div>

                    {!session && (
                        <p className="shop-hint text-center">
                            {t('Muốn lưu địa chỉ và xem lại đơn dễ hơn?', 'Want to save your address and see past orders?')}{' '}
                            <Link href="/login" className="shop-link">{t('Tạo tài khoản', 'Create an account')}</Link>
                        </p>
                    )}
                    <p className="shop-hint text-center">
                        {t('Cần hỗ trợ?', 'Need help?')}{' '}
                        <a href={`tel:${SHOP_CONTACT.phone}`} className="shop-link">{SHOP_CONTACT.phone}</a>
                        {ZALO_URL && <>{t(' hoặc ', ' or ')}<a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className="shop-link">{t('nhắn Zalo', 'message on Zalo')}</a></>}
                    </p>
                </div>
            </main>
            <ShopFooter />
        </div>
    );
}

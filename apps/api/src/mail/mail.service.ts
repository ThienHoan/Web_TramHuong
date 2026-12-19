import {
  reorderUrl,
  reorderSelectionUrl,
  storefrontOrigin,
} from './order-links';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ISendMailOptions } from '@nestjs-modules/mailer';
import { EMAIL_PROVIDER, type EmailProvider } from './email-provider';
import { NotificationDeliveryService } from './notification-delivery.service';
import type { NotificationEvent } from './notification.repository';
import { getSeasonalMailTheme } from './seasonal-mail';

interface IOrderForMail {
  user_id?: string | null;
  id: string;
  total: number;
  items: any[];
  shipping_info: {
    email: string;
    [key: string]: any;
  };
  status: string;
  payment_method?: string | null;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    @Inject(EMAIL_PROVIDER) private readonly emailProvider: EmailProvider,
    private readonly configService: ConfigService,
    @Optional() private readonly notifications?: NotificationDeliveryService,
  ) {}

  private async sendSafe(
    options: ISendMailOptions,
    reference?: { id: string; event: NotificationEvent },
  ): Promise<boolean> {
    try {
      if (this.notifications?.enabled && reference) {
        await this.notifications.capture(reference.id, reference.event);
        return true;
      }
      const result = await this.emailProvider.send(options);
      if (result.outcome !== 'accepted')
        this.logger.error('MAIL_DELIVERY_FAILED');
      return result.outcome === 'accepted';
    } catch {
      // SMTP errors can contain recipients, message bodies and credentials.
      this.logger.error('MAIL_DELIVERY_FAILED');
      // Non-blocking: Do not re-throw error to prevent stopping the order flow
      return false;
    }
  }

  private formatPrice(amount: number): string {
    try {
      const vnd = new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
      }).format(amount);
      return vnd;
    } catch {
      return `${amount} VND`;
    }
  }

  private paymentLabel(order: IOrderForMail): string {
    if (order.payment_method === 'sepay') {
      return 'Chuyển khoản, đã nhận tiền / Bank transfer, paid';
    }
    return order.shipping_info?.delivery_method === 'pickup'
      ? 'Thanh toán khi nhận tại cửa hàng / Pay at the store'
      : 'Thanh toán khi nhận hàng / Cash on delivery';
  }

  async sendReviewReminder(payload: unknown): Promise<boolean> {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload))
      return false;
    const data = payload as { to?: unknown; items?: unknown };
    if (
      typeof data.to !== 'string' ||
      data.to.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.to) ||
      !Array.isArray(data.items) ||
      !data.items.length ||
      data.items.length > 100
    )
      return false;
    const base = storefrontOrigin(
      this.configService.get<string>('FRONTEND_URL'),
    );
    if (!base) return false;
    const items: { title: string; url: string }[] = [];
    for (const raw of data.items as unknown[]) {
      if (!raw || typeof raw !== 'object') return false;
      const item = raw as { slug?: unknown; title?: unknown };
      if (
        typeof item.slug !== 'string' ||
        !/^[\p{L}\p{N}][\p{L}\p{N}_-]{0,199}$/u.test(item.slug) ||
        typeof item.title !== 'string' ||
        !item.title ||
        item.title.length > 300
      )
        return false;
      items.push({
        title: item.title,
        url: new URL(
          `/vi/products/${encodeURIComponent(item.slug)}?review=1#reviews`,
          base,
        ).href,
      });
    }
    return this.sendSafe({
      to: data.to,
      subject:
        'Chia sẻ cảm nhận về đơn hàng Thiên Phúc / Share your experience',
      template: './review-reminder',
      context: { items, theme: getSeasonalMailTheme() },
    });
  }

  async sendOrderConfirmation(order: IOrderForMail) {
    // Find main customer email - assuming user object is attached or we use shipping info?
    // In orders.service, we usually have user_id, but prompt says "shipping_info" has details.
    // Let's assume shipping_info.email Exists.
    const email = order.shipping_info?.email;
    if (!email) return;

    await this.sendSafe(
      {
        to: email,
        subject: `Xác nhận đơn hàng / Order confirmation #${order.id}`,
        template: './order-confirmation',
        context: {
          id: order.id,
          reorderUrl: order.user_id
            ? reorderUrl(
                order.id,
                this.configService.get<string>('FRONTEND_URL'),
              )
            : reorderSelectionUrl(
                order.items,
                this.configService.get<string>('FRONTEND_URL'),
              ),
          total: this.formatPrice(order.total),
          payment: this.paymentLabel(order),
          items: order.items.map((item: { price?: number }) => ({
            ...item,
            price:
              typeof item.price === 'number'
                ? this.formatPrice(item.price)
                : '',
          })),
          shipping: order.shipping_info,
          theme: getSeasonalMailTheme(),
        },
      },
      { id: order.id, event: 'order_confirmation' },
    );
  }

  async sendAdminAlert(order: IOrderForMail) {
    // Opt-in mock delivery must not accidentally send an admin email via SMTP.
    if (this.notifications?.enabled) return;
    const adminEmail = this.configService.get<string>('MAIL_ADMIN_ADDRESS');
    if (!adminEmail) return;

    await this.sendSafe({
      to: adminEmail,
      subject: `[Đơn mới] #${order.id} - ${this.formatPrice(order.total)}`,
      template: './admin-new-order',
      context: {
        id: order.id,
        total: this.formatPrice(order.total),
        payment: this.paymentLabel(order),
        items: order.items,
        shipping: order.shipping_info,
        date: new Date().toLocaleString('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
        }),
        theme: getSeasonalMailTheme(),
      },
    });
  }

  /** Resolves to false when the mail server did not accept the alert. */
  async sendPaymentReviewAlert(alert: {
    orderId: string;
    status: string;
    total: number;
    received: number;
    transactionCode: string;
    reason: string;
  }): Promise<boolean> {
    // Opt-in mock delivery must not accidentally send an admin email via SMTP.
    if (this.notifications?.enabled) return false;
    const adminEmail = this.configService.get<string>('MAIL_ADMIN_ADDRESS');
    if (!adminEmail) {
      this.logger.error('MAIL_ADMIN_ADDRESS_MISSING');
      return false;
    }

    return this.sendSafe({
      to: adminEmail,
      subject: `[Cần xử lý] Tiền đã về nhưng đơn #${alert.orderId} chưa được xác nhận`,
      template: './admin-payment-review',
      context: {
        id: alert.orderId,
        status: alert.status,
        total: this.formatPrice(alert.total),
        received: this.formatPrice(alert.received),
        transaction: alert.transactionCode,
        reason: alert.reason,
        theme: getSeasonalMailTheme(),
      },
    });
  }

  async sendPaymentSuccess(order: IOrderForMail) {
    const email = order.shipping_info?.email;
    if (!email) return;

    await this.sendSafe(
      {
        to: email,
        subject: `Payment Received for Order #${order.id}`,
        template: './payment-success',
        context: {
          id: order.id,
          total: this.formatPrice(order.total),
          theme: getSeasonalMailTheme(),
        },
      },
      { id: order.id, event: 'payment_success' },
    );
  }

  async sendOrderStatusUpdate(order: IOrderForMail) {
    const email = order.shipping_info?.email;
    if (!email) return;

    let subject = `Order #${order.id} Update`;

    switch (order.status) {
      case 'PAID':
      case 'CONFIRMED':
        subject = `Order #${order.id} Confirmed`;
        break;
      case 'SHIPPED':
        subject = `Order #${order.id} is on the way!`;
        break;
      case 'COMPLETED':
      case 'DELIVERED':
        subject = `Order #${order.id} Delivered Successfully`;
        break;
      case 'CANCELED':
        subject = `Order #${order.id} Canceled`;
        break;
    }

    await this.sendSafe(
      {
        to: email,
        subject,
        template: './order-status',
        context: {
          id: order.id,
          status: order.status,
          items: order.items,
          theme: getSeasonalMailTheme(),
        },
      },
      { id: order.id, event: 'order_status' },
    );
  }
}

"use client";

import { Link } from "@/i18n/routing";
import { ArrowUpRight, Phone, Mail } from "lucide-react";
import { BrandLockup, BRAND } from "@/components/brand/BrandIdentity";

import { SHOP_CONTACT } from '@/lib/legal';
import { LegalLinks } from "@/components/legal/LegalLinks";
import { SellerInfo } from "@/components/legal/SellerInfo";
import { DmcaBadge } from "@/components/legal/DmcaBadge";

export default function TraditionalFooter() {
  return (
    <footer className="atelier-footer mt-auto">
      <div className="atelier-footer-inner">
        <div className="atelier-footer-heading">
          <div>
            <span className="atelier-footer-eyebrow">
              THIÊN PHÚC · TRẦM HƯƠNG VIỆT
            </span>
            <h2>{BRAND.signature}</h2>
          </div>
          <Link href="/contact">
            Cùng tìm hương phù hợp <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="atelier-footer-columns">
          <div>
            <Link href="/" className="atelier-footer-brand">
              <BrandLockup inverse />
            </Link>
            <p>
              Từ trầm hương Việt đến những nghi thức nhỏ mỗi ngày. Chúng tôi
              trân trọng từng phẩm vật bạn mang về nhà.
            </p>
          </div>
          <div>
            <h3>Ghé thăm Thiên Phúc</h3>
            <ul>
              <li>{SHOP_CONTACT.address}</li>
              <li>08:00 – 21:00, mỗi ngày</li>
              <li>
                <a href={`tel:${SHOP_CONTACT.phone}`}>
                  <Phone size={15} />
                  0356.176.878
                </a>
              </li>
              <li>
                <a href={`mailto:${SHOP_CONTACT.email}`}>
                  <Mail size={15} />
                  {SHOP_CONTACT.email}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3>Tiếp tục khám phá</h3>
            <ul>
              <li>
                <Link href="/products">Bộ sưu tập trầm hương</Link>
              </li>
              <li>
                <Link href="/about">Về Thiên Phúc</Link>
              </li>
              <li>
                <Link href="/blog">Chuyện hương trầm</Link>
              </li>
              <li>
                <Link href="/order-lookup">Tra cứu đơn hàng</Link>
              </li>
              <li>
                <Link href="/partnership">Đồng hành & hợp tác</Link>
              </li>
              <li>
                <a
                  href={SHOP_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Facebook <ArrowUpRight size={14} />
                </a>
              </li>
            </ul>
          </div>
        </div>
        <LegalLinks />
        <SellerInfo />
        <div className="brand-footer-signature" aria-hidden="true">
          <span>Thiên Phúc.</span>
          <span>
            HƯƠNG VIỆT
            <br />
            NẾP AN YÊN.
          </span>
        </div>
        <div className="atelier-footer-bottom items-center">
          <span>
            © {new Date().getFullYear()} THIÊN PHÚC · TRẦM HƯƠNG VIỆT
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <DmcaBadge />
            <span>HUẾ, VIỆT NAM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

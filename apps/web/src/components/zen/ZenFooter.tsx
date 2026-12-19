'use client';

import { BrandLockup } from "@/components/brand/BrandIdentity";
import { Link } from '@/i18n/routing';

import { SHOP_CONTACT } from '@/lib/legal';
import { LegalLinks } from "@/components/legal/LegalLinks";
import { SellerInfo } from "@/components/legal/SellerInfo";
import { DmcaBadge } from "@/components/legal/DmcaBadge";

export default function ZenFooter() {
    return (
        <footer className="bg-zen-100 dark:bg-[#0f0f0f] pt-20 pb-12 border-t border-zen-200 dark:border-zinc-800">
            <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
                    <div className="md:col-span-4 lg:col-span-5 pr-8">
                        <Link href="/" className="text-xl tracking-[0.2em] font-serif uppercase font-bold text-zen-900 dark:text-white block mb-6">
                            <BrandLockup locale="en" />
                        </Link>
                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-7 font-display font-light max-w-sm">
                            Bringing the sacred scent of Vietnamese agarwood to the modern sanctuary. An invitation to pause, breathe, and reconnect.
                        </p>
                    </div>
                    <div className="md:col-span-2 lg:col-span-2">
                        <h4 className="type-label text-zen-900 dark:text-white mb-6">Shop</h4>
                        <ul className="space-y-4">
                            <li><Link href="/products" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">All products</Link></li>
                            <li><Link href="/contact" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Product advice</Link></li>
                            <li><Link href="/policies/shipping" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Delivery &amp; payment</Link></li>
                            <li><Link href="/order-lookup" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Track an order</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-2 lg:col-span-2">
                        <h4 className="type-label text-zen-900 dark:text-white mb-6">About</h4>
                        <ul className="space-y-4">
                            <li><Link href="/#story" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Our Story</Link></li>
                            <li><Link href="/blog" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Journal</Link></li>
                            <li><Link href="/about" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">About us</Link></li>
                            <li><Link href="/partnership" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Partnerships</Link></li>
                            <li><Link href="/contact" className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors uppercase tracking-wide font-light font-display">Contact</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-4 lg:col-span-3">
                        <h4 className="type-label text-zen-900 dark:text-white mb-6">Contact</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-light font-display">Hue City, Vietnam</p>
                        <a href={`mailto:${SHOP_CONTACT.email}`} className="text-xs text-gray-600 dark:text-gray-400 hover:text-zen-secondary transition-colors font-light block font-display">{SHOP_CONTACT.email}</a>
                    </div>
                </div>
        <LegalLinks />
                <SellerInfo />
                <div className="border-t border-zen-200/50 dark:border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs uppercase tracking-widest text-gray-400 font-light font-display">
                    <p>© {new Date().getFullYear()} Thiên Phúc · Vietnamese Agarwood.</p>
                    <div className="flex items-center space-x-6 mt-4 md:mt-0">
                        <DmcaBadge />
                        <a href={SHOP_CONTACT.facebookUrl} className="hover:text-zen-secondary transition-colors">Facebook</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

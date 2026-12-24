'use client';

import { Link, usePathname } from '@/i18n/routing';
import { BrandLockup } from "@/components/brand/BrandIdentity";
import TraditionalCartDrawer from '../traditional/TraditionalCartDrawer';
import { useState } from 'react';
import ZenSearchOverlay from '@/components/zen/ZenSearchOverlay';
import { AppIcon } from "@/components/icons/AppIcon";

export default function ZenHeader({ locale }: { locale: string }) {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const nextLocale = locale === 'en' ? 'vi' : 'en';

    if (/^\/admin(?:\/|$)/.test(pathname)) return null;

    return (
        <>
            <ZenSearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} locale={locale} theme="zen" />
            <nav className="tp-zen-header fixed w-full z-50 bg-zen-50/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zen-200/50 dark:border-zinc-800 transition-colors duration-300">
                <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-24 flex items-center justify-between">
                    <div className="flex items-center gap-12">
                        <Link href="/" className="tp-zen-brand font-serif uppercase font-light text-zen-900 dark:text-white">
                            <BrandLockup locale="en" />
                        </Link>
                        <div className="hidden lg:flex items-center space-x-10 pl-8 border-l border-zen-200 dark:border-zinc-800 h-8">
                            <Link href="/products" className="text-xs uppercase tracking-superwide font-light text-zen-800 hover:text-zen-primary transition-colors dark:text-gray-300">Shop</Link>
                            <Link href="/blog" className="text-xs uppercase tracking-superwide font-light text-zen-800 hover:text-zen-primary transition-colors dark:text-gray-300">Journal</Link>
                            <Link href="/order-lookup" className="text-xs uppercase tracking-superwide font-light text-zen-800 hover:text-zen-primary transition-colors dark:text-gray-300">Track Order</Link>
                        </div>
                    </div>
                    <div className="tp-zen-actions flex items-center text-zen-800 dark:text-gray-300">
                        <button
                            type="button"
                            aria-label="Search products and journal"
                            title="Search products and journal"
                            onClick={() => setIsSearchOpen(true)}
                            className="hidden lg:inline-flex items-center gap-2.5 px-4 py-2 min-h-10 rounded-sm border border-zen-200 dark:border-zinc-800 bg-white/75 dark:bg-zinc-900/75 text-xs tracking-wide text-zen-800/75 dark:text-zinc-300 hover:border-zen-secondary hover:text-zen-900 dark:hover:text-white transition-colors"
                        >
                            <AppIcon name="search" className="font-light text-[16px]" />
                            <span className="whitespace-nowrap">Search products, journal…</span>
                        </button>
                        <button
                            type="button"
                            aria-label="Search products and journal"
                            title="Search products and journal"
                            onClick={() => setIsSearchOpen(true)}
                            className="lg:hidden min-h-11 min-w-11 flex items-center justify-center hover:text-zen-primary transition-colors"
                        >
                            <AppIcon name="search" className="font-light text-[22px]" />
                        </button>

                        <TraditionalCartDrawer />

                        <Link href={pathname} locale={nextLocale} className="text-xs uppercase tracking-widest font-light hover:text-zen-primary transition-colors border border-zen-200 dark:border-zinc-700 px-2 py-1 rounded-sm">
                            {nextLocale.toUpperCase()}
                        </Link>

                        {/* Auth / Menu Logic */}
                        <div className="relative">
                            <button aria-label="Open menu"
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="hover:text-zen-primary transition-colors lg:hidden"
                            >
                                <AppIcon name="menu" className="font-light text-[22px]" />
                            </button>


                            {/* Dropdown Menu (Mobile + Desktop) */}
                            {menuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-zinc-900 text-zen-900 dark:text-white text-sm rounded-sm shadow-xl py-2 border border-zen-100 dark:border-zinc-800">
                                    {/* Mobile Links */}
                                    <div className="lg:hidden border-b border-zen-100 dark:border-zinc-800 mb-2 pb-2">
                                        <button onClick={() => { setIsSearchOpen(true); setMenuOpen(false); }} className="block w-full text-left px-6 py-2 hover:bg-zen-50 dark:hover:bg-zinc-800 font-light uppercase tracking-wide text-xs">Search</button>
                                        <Link href="/products" className="block px-6 py-2 hover:bg-zen-50 dark:hover:bg-zinc-800 font-light uppercase tracking-wide text-xs">Shop</Link>
                                        <Link href="/#story" className="block px-6 py-2 hover:bg-zen-50 dark:hover:bg-zinc-800 font-light uppercase tracking-wide text-xs">Our Story</Link>
                                        <Link href="/blog" className="block px-6 py-2 hover:bg-zen-50 dark:hover:bg-zinc-800 font-light uppercase tracking-wide text-xs">Journal</Link>
                                        <Link href="/order-lookup" className="block px-6 py-2 hover:bg-zen-50 dark:hover:bg-zinc-800 font-light uppercase tracking-wide text-xs">Track Order</Link>
                                    </div>

                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav >
        </>
    );
}

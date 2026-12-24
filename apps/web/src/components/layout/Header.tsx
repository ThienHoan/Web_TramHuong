
'use client';

import { Link, usePathname } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { useAuth } from '../providers/AuthProvider';
import { useCart } from '../providers/CartProvider';
import { useState } from 'react';
import { BrandLockup } from "@/components/brand/BrandIdentity";
import { Heart } from 'lucide-react';

export default function Header() {
    const { user, role, profile, signOut } = useAuth();
    const { count } = useCart();
    const pathname = usePathname();
    const locale = useLocale();
    const nextLocale = locale === 'en' ? 'vi' : 'en';
    const [menuOpen, setMenuOpen] = useState(false);

    // Check if we are on the homepage
    const isHome = pathname === '/' || pathname === '/en' || pathname === '/vi';

    // Theme classes based on route
    const headerClass = isHome
        ? "fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md text-zen-900 border-b border-zen-200/50 transition-colors duration-300"
        : "fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md text-white border-b border-white/10 transition-colors duration-300";

    const linkHoverClass = isHome
        ? "hover:text-zen-secondary transition-colors"
        : "hover:text-amber-400 transition-colors";

    return (
        <header className={headerClass}>
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo / Home */}
                <Link href="/" className="text-xl font-bold tracking-widest uppercase font-serif">
                    <BrandLockup compact inverse={!isHome} locale="en" />
                </Link>

                {/* Navigation */}
                <nav className="hidden md:flex gap-8 text-sm font-light font-display tracking-wide">
                    <Link href="/products" className={linkHoverClass}>Products</Link>
                    <Link href="/contact" className={linkHoverClass}>Contact</Link>
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-6">
                    {/* Wishlist */}
                    <Link href="/account/wishlist" className={`relative ${isHome ? 'hover:text-zen-secondary' : 'hover:text-red-500'} transition-colors`} title="My Wishlist">
                        <Heart size={20} aria-hidden="true" />
                    </Link>

                    {/* Cart */}
                    <Link href="/checkout" className={`relative ${linkHoverClass}`}>
                        Cart ({count})
                    </Link>

                    {/* Auth */}
                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className={`flex items-center gap-2 ${linkHoverClass} text-sm`}
                            >
                                <span>{profile?.full_name || user.email?.split('@')[0]}</span>
                                {role === 'ADMIN' && <span className="text-xs bg-red-600 text-white px-1 rounded-md">ADMIN</span>}
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-48 bg-white text-black text-sm rounded-xl shadow-lg py-1 border border-gray-100">
                                    <Link href="/account/profile" className="block px-4 py-2 hover:bg-gray-100">My Profile</Link>
                                    <Link href="/account/reviews" className="block px-4 py-2 hover:bg-gray-100">My Reviews</Link>
                                    <Link href="/account/orders" className="block px-4 py-2 hover:bg-gray-100">My Orders</Link>
                                    {(role === 'ADMIN' || role === 'STAFF') && (
                                        <Link href="/admin/dashboard" className="block px-4 py-2 hover:bg-gray-100 text-red-600 font-bold">Admin Dashboard</Link>
                                    )}
                                    <button
                                        onClick={() => signOut()}
                                        className="block w-full text-left px-4 py-2 hover:bg-gray-100 border-t"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link href="/login" className={`text-sm border ${isHome ? 'border-zen-900/30' : 'border-white/30'} px-4 py-1.5 rounded-md hover:bg-zen-secondary hover:text-white transition-colors`}>
                            Login
                        </Link>
                    )}

                    {/* Lang Switcher (Strict Theme Coupling) */}
                    <Link href={pathname} locale={nextLocale} className={`text-xs opacity-50 hover:opacity-100 uppercase font-bold border ${isHome ? 'border-zen-900/30' : 'border-white/30'} px-2 py-1 rounded-md`}>
                        {nextLocale.toUpperCase()}
                    </Link>
                </div>
            </div>
        </header>
    );
}

import createNextIntlPlugin from 'next-intl/plugin';
import { withSentryConfig } from '@sentry/nextjs/config';
import withBundleAnalyzer from '@next/bundle-analyzer';

const withNextIntl = createNextIntlPlugin();

const bundleAnalyzer = withBundleAnalyzer({
    enabled: process.env.ANALYZE === 'true',
});

const nextConfig: import('next').NextConfig = {
    output: 'standalone',
    experimental: {
        proxyClientMaxBodySize: '32mb',
        proxyTimeout: 120000,
        // Optimize package imports to reduce bundle size
        optimizePackageImports: [
            'lucide-react',
            'recharts',
            'framer-motion',
            '@radix-ui/react-avatar',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-select',
        ],
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https' as const,
                hostname: 'ui-avatars.com',
            },
            {
                protocol: 'https' as const,
                hostname: 'lh3.googleusercontent.com',
            },
            {
                protocol: 'https' as const,
                hostname: 'images.unsplash.com',
            },
            {
                protocol: 'https' as const,
                hostname: 'plus.unsplash.com',
            },
            {
                protocol: 'https' as const,
                hostname: 'rzbcqbbkjbylvdpoixhp.supabase.co',
            },
            {
                protocol: 'https' as const,
                hostname: 'static.kinhtedouong.vn',
            },
            {
                protocol: 'https' as const,
                hostname: 'file.hstatic.net',
            },
            {
                protocol: 'https' as const,
                hostname: 'encrypted-tbn0.gstatic.com',
            },
        ],
        // Modern image formats for better compression
        formats: ['image/avif', 'image/webp'],
        // Configured quality levels used in the application
        qualities: [70, 75, 80, 85, 90],
        // Optimized responsive breakpoints
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        // Cache images for 1 year
        minimumCacheTTL: 60 * 60 * 24 * 365,
    },
    async redirects() {
        return [
            {
                source: '/:locale(vi|en)/traditional',
                destination: '/:locale',
                permanent: true,
            },
            {
                source: '/:locale(vi|en)/zen',
                destination: '/:locale',
                permanent: true,
            },
            {
                source: '/traditional',
                destination: '/vi',
                permanent: true,
            },
            {
                source: '/zen',
                destination: '/en',
                permanent: true,
            }
        ];
    },
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: `${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/+$/, '').replace(/\/api$/, '')}/api/:path*`,
            },
        ];
    },
};

// Source maps are uploaded only when SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT
// are set at build time; otherwise the build behaves as before.
export default bundleAnalyzer(
    withSentryConfig(withNextIntl(nextConfig), {
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        silent: !process.env.CI,
        telemetry: false,
    })
);

import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

// AI search/assistant and training crawlers (GPTBot, OAI-SearchBot, ChatGPT-User,
// ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended,
// Applebot-Extended, ...) are intentionally allowed so AI answers can read and
// recommend the shop. Only bulk scrapers with little benefit are refused.
const BLOCKED_BOTS = [
    'CCBot',
    'Bytespider',
];

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin/', '/vi/admin/', '/en/admin/', '/api/'],
            },
            ...BLOCKED_BOTS.map(userAgent => ({ userAgent, disallow: '/' })),
        ],
        sitemap: absoluteUrl('/sitemap.xml'),
    };
}

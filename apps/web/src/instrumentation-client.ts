import * as Sentry from '@sentry/nextjs';
import { SENTRY_DATA_COLLECTION, SENTRY_TRACES_SAMPLE_RATE } from '@/lib/sentry-options';

// Browser errors. Without NEXT_PUBLIC_SENTRY_DSN nothing is sent.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: !!dsn && process.env.NODE_ENV === 'production',
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'production',
  dataCollection: { ...SENTRY_DATA_COLLECTION, httpBodies: [] },
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  // Noise from browser extensions and flaky mobile networks.
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'ResizeObserver loop completed with undelivered notifications',
    'Non-Error promise rejection captured',
  ],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

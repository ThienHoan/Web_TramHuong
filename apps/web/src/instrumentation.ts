import * as Sentry from '@sentry/nextjs';
import { SENTRY_DATA_COLLECTION, SENTRY_TRACES_SAMPLE_RATE } from '@/lib/sentry-options';

// Server and edge errors (server components, route handlers, proxy).
export async function register() {
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn || process.env.NODE_ENV !== 'production') return;
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || 'production',
    dataCollection: { ...SENTRY_DATA_COLLECTION, httpBodies: [] },
    tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  });
}

export const onRequestError = Sentry.captureRequestError;

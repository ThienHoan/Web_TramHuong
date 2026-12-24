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

export const onRequestError: typeof Sentry.captureRequestError = (
  error,
  request,
  errorContext
) => {
  // Ignore malformed FormData body errors from bots/scanners probing RSC / Server Action endpoints.
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : '';
  if (message.includes('Failed to parse body as FormData')) {
    return;
  }
  return Sentry.captureRequestError(error, request, errorContext);
};

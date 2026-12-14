'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

// Last-resort page when the root layout itself crashes (no providers, no i18n).
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="vi">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFF9F0', fontFamily: 'system-ui, sans-serif', color: '#3b2a1a' }}>
        <main style={{ maxWidth: 420, padding: 32, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, marginBottom: 8 }}>Đã có lỗi xảy ra</h1>
          <p style={{ marginBottom: 24, lineHeight: 1.5 }}>
            Rất tiếc, trang web gặp sự cố. Vui lòng thử lại hoặc quay về trang chủ.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => reset()} style={{ minHeight: 44, padding: '0 20px', border: 0, borderRadius: 12, background: '#b45309', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              Thử lại
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the router may be broken here */}
            <a href="/vi" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 20px', borderRadius: 12, border: '1px solid #fcd34d', color: '#b45309', fontWeight: 700, textDecoration: 'none' }}>
              Về trang chủ
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

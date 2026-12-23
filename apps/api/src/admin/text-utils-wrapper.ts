/**
 * Text Utils Wrapper
 *
 * Feature-flagged Rust text processor with automatic JavaScript fallback.
 * Set USE_RUST_TEXT=true to enable Rust implementation.
 */

// Feature flag
const USE_RUST = process.env.USE_RUST_TEXT === 'true';

let rustModule:
  typeof import('../../../../rust-modules/text-utils/index.js') | null = null;

// Try to load Rust module
if (USE_RUST) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment
    rustModule = require('../../../../rust-modules/text-utils/index.js');
    console.log('[TextUtils] Using Rust implementation');
  } catch (error) {
    console.warn(
      '[TextUtils] Failed to load Rust module, falling back to JavaScript:',
      error,
    );
  }
}

// JavaScript fallback implementations
function jsSlugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function jsNormalizeNfc(text: string): string {
  return text.normalize('NFC');
}

function jsNormalizeNfd(text: string): string {
  return text.normalize('NFD');
}

function jsParseNumber(text: string): number {
  const trimmed = text.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return NaN;
  }
  return parseFloat(trimmed);
}

function jsFileKey(text: string): string {
  return text.normalize('NFC').toLowerCase();
}

// Exported functions with automatic routing
export function slugify(text: string): string {
  if (rustModule) {
    return rustModule.slugify(text);
  }
  return jsSlugify(text);
}

export function slugifyBatch(texts: string[]): string[] {
  if (rustModule) {
    return rustModule.slugifyBatch(texts);
  }
  return texts.map(jsSlugify);
}

export function normalizeNfc(text: string): string {
  if (rustModule) {
    return rustModule.normalizeNfc(text);
  }
  return jsNormalizeNfc(text);
}

export function normalizeNfd(text: string): string {
  if (rustModule) {
    return rustModule.normalizeNfd(text);
  }
  return jsNormalizeNfd(text);
}

export function normalizeNfcBatch(texts: string[]): string[] {
  if (rustModule) {
    return rustModule.normalizeNfcBatch(texts);
  }
  return texts.map(jsNormalizeNfc);
}

export function normalizeNfdBatch(texts: string[]): string[] {
  if (rustModule) {
    return rustModule.normalizeNfdBatch(texts);
  }
  return texts.map(jsNormalizeNfd);
}

export function parseNumber(text: string): number {
  if (rustModule) {
    return rustModule.parseNumber(text);
  }
  return jsParseNumber(text);
}

export function parseNumberBatch(texts: string[]): number[] {
  if (rustModule) {
    return rustModule.parseNumberBatch(texts);
  }
  return texts.map(jsParseNumber);
}

export function fileKey(text: string): string {
  if (rustModule) {
    return rustModule.fileKey(text);
  }
  return jsFileKey(text);
}

export function fileKeyBatch(texts: string[]): string[] {
  if (rustModule) {
    return rustModule.fileKeyBatch(texts);
  }
  return texts.map(jsFileKey);
}

// Re-export types for compatibility
export type {};

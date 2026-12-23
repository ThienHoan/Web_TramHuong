/**
 * Slugify Vietnamese text to URL-safe format
 */
export function slugify(text: string): string;

/**
 * Batch slugify multiple strings
 */
export function slugifyBatch(texts: string[]): string[];

/**
 * Normalize text to NFC (composed form)
 */
export function normalizeNfc(text: string): string;

/**
 * Normalize text to NFD (decomposed form)
 */
export function normalizeNfd(text: string): string;

/**
 * Batch normalize to NFC
 */
export function normalizeNfcBatch(texts: string[]): string[];

/**
 * Batch normalize to NFD
 */
export function normalizeNfdBatch(texts: string[]): string[];

/**
 * Parse number string (for prices/quantities)
 */
export function parseNumber(text: string): number;

/**
 * Batch parse numbers
 */
export function parseNumberBatch(texts: string[]): number[];

/**
 * File key normalization (lowercase NFC)
 */
export function fileKey(text: string): string;

/**
 * Batch file key normalization
 */
export function fileKeyBatch(texts: string[]): string[];

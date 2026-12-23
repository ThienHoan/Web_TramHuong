/**
 * Text Utils Performance Benchmark
 *
 * Compare Rust vs JavaScript text processing performance
 */

import * as textUtils from './text-utils-wrapper';

// Disable Rust to test JS
const jsTextUtils = {
  slugify: (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),

  normalizeNfc: (text: string) => text.normalize('NFC'),

  normalizeNfd: (text: string) => text.normalize('NFD'),

  parseNumber: (text: string) => {
    const trimmed = text.trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
      return NaN;
    }
    return parseFloat(trimmed);
  },

  fileKey: (text: string) => text.normalize('NFC').toLowerCase(),
};

console.log('=== Text Utils Performance Benchmark ===\n');

// Test data
const vietnameseNames = [
  'Trầm Hương Việt Nam',
  'Áo đầm nữ cao cấp',
  'Vòng tay phong thủy',
  'Nhẫn bạc đính đá',
  'Dây chuyền vàng 24K',
  'Bông tai ngọc trai',
  'Mặt dây chuyền hổ phách',
  'Lắc tay bạc 925',
];

const priceStrings = [
  '123000',
  '45.50',
  '999.99',
  '1234567',
  '0.99',
  '100.00',
  '250.75',
  '999999.99',
];

const batchSizes = [100, 1000];

// Benchmark helper
function benchmark(name: string, fn: () => void, iterations: number = 1) {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    fn();
  }
  const end = performance.now();
  const duration = end - start;
  const perOp = duration / iterations;
  return { duration, perOp };
}

console.log('--- Test 1: Slugify Batch Processing ---');
for (const size of batchSizes) {
  const batch: string[] = Array(size)
    .fill(vietnameseNames)
    .flat()
    .slice(0, size) as string[];

  // Rust batch
  const rustBatch = benchmark(
    `Rust batch (${size} items)`,
    () => textUtils.slugifyBatch(batch),
    10,
  );

  // Rust individual
  const rustIndividual = benchmark(
    `Rust individual (${size} items)`,
    () => batch.map((name: string) => textUtils.slugify(name)),
    10,
  );

  // JavaScript batch
  const jsBatch = benchmark(
    `JS batch (${size} items)`,
    () => batch.map((name: string) => jsTextUtils.slugify(name)),
    10,
  );

  console.log(`\nBatch size: ${size}`);
  console.log(
    `  Rust batch:       ${rustBatch.perOp.toFixed(2)}ms per operation`,
  );
  console.log(
    `  Rust individual:  ${rustIndividual.perOp.toFixed(2)}ms per operation`,
  );
  console.log(
    `  JS batch:         ${jsBatch.perOp.toFixed(2)}ms per operation`,
  );

  const rustBatchSpeedup = jsBatch.perOp / rustBatch.perOp;
  const rustIndividualSpeedup = jsBatch.perOp / rustIndividual.perOp;

  console.log(`  Rust batch speedup:      ${rustBatchSpeedup.toFixed(2)}x`);
  console.log(
    `  Rust individual speedup: ${rustIndividualSpeedup.toFixed(2)}x`,
  );
}

console.log('\n--- Test 2: Unicode Normalization Batch ---');
for (const size of batchSizes) {
  const batch: string[] = Array(size)
    .fill(vietnameseNames)
    .flat()
    .slice(0, size) as string[];

  const rustNfc = benchmark(
    `Rust NFC (${size} items)`,
    () => textUtils.normalizeNfcBatch(batch),
    10,
  );

  const rustNfd = benchmark(
    `Rust NFD (${size} items)`,
    () => textUtils.normalizeNfdBatch(batch),
    10,
  );

  const jsNfc = benchmark(
    `JS NFC (${size} items)`,
    () => batch.map((name: string) => jsTextUtils.normalizeNfc(name)),
    10,
  );

  const jsNfd = benchmark(
    `JS NFD (${size} items)`,
    () => batch.map((name: string) => jsTextUtils.normalizeNfd(name)),
    10,
  );

  console.log(`\nBatch size: ${size}`);
  console.log(
    `  Rust NFC: ${rustNfc.perOp.toFixed(2)}ms (${(jsNfc.perOp / rustNfc.perOp).toFixed(2)}x)`,
  );
  console.log(
    `  Rust NFD: ${rustNfd.perOp.toFixed(2)}ms (${(jsNfd.perOp / rustNfd.perOp).toFixed(2)}x)`,
  );
  console.log(`  JS NFC:   ${jsNfc.perOp.toFixed(2)}ms`);
  console.log(`  JS NFD:   ${jsNfd.perOp.toFixed(2)}ms`);
}

console.log('\n--- Test 3: Number Parsing Batch ---');
for (const size of batchSizes) {
  const batch: string[] = Array(size)
    .fill(priceStrings)
    .flat()
    .slice(0, size) as string[];

  const rustBatch = benchmark(
    `Rust batch (${size} items)`,
    () => textUtils.parseNumberBatch(batch),
    10,
  );

  const jsBatch = benchmark(
    `JS batch (${size} items)`,
    () => batch.map((str: string) => jsTextUtils.parseNumber(str)),
    10,
  );

  console.log(`\nBatch size: ${size}`);
  console.log(
    `  Rust: ${rustBatch.perOp.toFixed(2)}ms (${(jsBatch.perOp / rustBatch.perOp).toFixed(2)}x)`,
  );
  console.log(`  JS:   ${jsBatch.perOp.toFixed(2)}ms`);
}

console.log('\n--- Test 4: File Key Normalization Batch ---');
const filenames = [
  'Product_Image_01.jpg',
  'Áo_Đầm.PNG',
  'TRẦM_HƯƠNG.webp',
  'Café_Menu.pdf',
  'Invoice_2024.xlsx',
];

for (const size of batchSizes) {
  const batch: string[] = Array(size)
    .fill(filenames)
    .flat()
    .slice(0, size) as string[];

  const rustBatch = benchmark(
    `Rust batch (${size} items)`,
    () => textUtils.fileKeyBatch(batch),
    10,
  );

  const jsBatch = benchmark(
    `JS batch (${size} items)`,
    () => batch.map((name: string) => jsTextUtils.fileKey(name)),
    10,
  );

  console.log(`\nBatch size: ${size}`);
  console.log(
    `  Rust: ${rustBatch.perOp.toFixed(2)}ms (${(jsBatch.perOp / rustBatch.perOp).toFixed(2)}x)`,
  );
  console.log(`  JS:   ${jsBatch.perOp.toFixed(2)}ms`);
}

console.log('\n--- Summary ---');
console.log(
  'Rust text-utils provides consistent performance for batch operations.',
);
console.log(
  'For small batches (<100), JavaScript may be faster due to N-API overhead.',
);
console.log(
  'For large batches (>1000), Rust shows better scaling and predictable performance.',
);
console.log('\n✅ Benchmark completed!');

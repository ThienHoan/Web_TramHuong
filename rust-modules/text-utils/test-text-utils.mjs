import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const textUtils = require('./index.js');

console.log('=== Text Utils Test Suite ===\n');

// Test 1: Slugify Vietnamese text
console.log('Test 1: Slugify');
const testStrings = [
  'Trầm Hương',
  'Áo đầm',
  'Café ☕',
  'Hello World!',
  '--multiple---dashes--',
  'Sản phẩm 123',
];

for (const str of testStrings) {
  const result = textUtils.slugify(str);
  console.log(`  slugify("${str}") = "${result}"`);
}

// Test 2: Batch slugify
console.log('\nTest 2: Batch Slugify');
const batchResults = textUtils.slugifyBatch(testStrings);
console.log(`  Input: ${testStrings.length} strings`);
console.log(`  Output: ${batchResults.length} slugs`);
console.log(`  Results: ${batchResults.join(', ')}`);

// Test 3: Unicode normalization
console.log('\nTest 3: Unicode Normalization');
const unicodeTests = ['café', 'Trầm Hương', 'naïve'];
for (const str of unicodeTests) {
  const nfc = textUtils.normalizeNfc(str);
  const nfd = textUtils.normalizeNfd(str);
  console.log(`  "${str}" -> NFC(${nfc.length} chars), NFD(${nfd.length} chars)`);
}

// Test 4: Parse numbers
console.log('\nTest 4: Parse Numbers');
const numberTests = [
  '123',
  '123.45',
  '0.99',
  'abc',
  '123.456',
  '12,345',
  '  99.5  ',
];

for (const str of numberTests) {
  const result = textUtils.parseNumber(str);
  console.log(`  parseNumber("${str}") = ${result}`);
}

// Test 5: Batch parse numbers
console.log('\nTest 5: Batch Parse Numbers');
const numberBatch = textUtils.parseNumberBatch(numberTests);
console.log(`  Valid numbers: ${numberBatch.filter(n => !isNaN(n)).length}/${numberTests.length}`);

// Test 6: File key normalization
console.log('\nTest 6: File Key Normalization');
const filenameTests = ['Test.TXT', 'Café.jpg', 'IMAGE_01.PNG'];
for (const str of filenameTests) {
  const result = textUtils.fileKey(str);
  console.log(`  fileKey("${str}") = "${result}"`);
}

// Test 7: Performance benchmark
console.log('\nTest 7: Performance Benchmark');

// Slugify benchmark
const iterations = 10000;
const testString = 'Trầm Hương Việt Nam 2024';

console.time('  Rust slugify (10k iterations)');
for (let i = 0; i < iterations; i++) {
  textUtils.slugify(testString);
}
console.timeEnd('  Rust slugify (10k iterations)');

// Batch benchmark
const batchSize = 1000;
const largeBatch = Array(batchSize).fill(testString);

console.time('  Rust slugify batch (1k items)');
textUtils.slugifyBatch(largeBatch);
console.timeEnd('  Rust slugify batch (1k items)');

// JavaScript comparison (for reference)
function jsSlugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

console.time('  JS slugify (10k iterations)');
for (let i = 0; i < iterations; i++) {
  jsSlugify(testString);
}
console.timeEnd('  JS slugify (10k iterations)');

console.time('  JS slugify batch (1k items)');
largeBatch.map(jsSlugify);
console.timeEnd('  JS slugify batch (1k items)');

// Test 8: Edge cases
console.log('\nTest 8: Edge Cases');
const edgeCases = [
  '',
  '   ',
  '123',
  '---',
  'ĐẶC BIỆT',
  '中文字符',
];

for (const str of edgeCases) {
  const result = textUtils.slugify(str);
  console.log(`  slugify("${str}") = "${result}"`);
}

console.log('\n✅ All tests completed!');

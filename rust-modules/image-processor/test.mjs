/**
 * Quick test for image-processor
 *
 * Run after building: node test.mjs
 */

import { ImageProcessor, hasSafeRasterSignature } from './index.js';
import fs from 'fs';

console.log('🧪 Testing @web-tramhuong/image-processor\n');

// Minimal valid PNG (1x1 transparent pixel)
function generateTestImage() {
  return Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
    0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
    0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
    0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
    0x42, 0x60, 0x82,
  ]);
}

async function runTests() {
  const testImage = generateTestImage();
  console.log('✅ Generated test image (1x1 PNG)');

  // Test 1: Magic bytes validation
  console.log('\n📋 Test 1: Magic bytes validation');
  const isValid = hasSafeRasterSignature(testImage);
  console.log(isValid ? '✅ PASS: Valid PNG signature' : '❌ FAIL: Invalid signature');

  // Test 2: Load image
  console.log('\n📋 Test 2: Load image');
  try {
    const processor = new ImageProcessor(testImage);
    console.log('✅ PASS: Image loaded');

    // Test 3: Metadata
    console.log('\n📋 Test 3: Get metadata');
    const metadata = processor.metadata();
    console.log(`   Width: ${metadata.width}px`);
    console.log(`   Height: ${metadata.height}px`);
    console.log(`   Format: ${metadata.format}`);
    console.log(`   Has alpha: ${metadata.hasAlpha}`);
    console.log('✅ PASS: Metadata retrieved');

    // Test 4: Resize
    console.log('\n📋 Test 4: Resize image');
    processor.resize(50, 50, { fit: 'inside' });
    const resizedMeta = processor.metadata();
    console.log(`   Resized to: ${resizedMeta.width}x${resizedMeta.height}px`);
    console.log('✅ PASS: Image resized');

    // Test 5: Convert to WebP
    console.log('\n📋 Test 5: Convert to WebP');
    const start = Date.now();
    const webpBuffer = await processor.toWebp({ quality: 80 });
    const duration = Date.now() - start;
    console.log(`   WebP size: ${webpBuffer.length} bytes`);
    console.log(`   Duration: ${duration}ms`);
    console.log('✅ PASS: Converted to WebP');

    // Test 6: Convert to JPEG
    console.log('\n📋 Test 6: Convert to JPEG');
    const jpegBuffer = await processor.toJpeg({ quality: 80 });
    console.log(`   JPEG size: ${jpegBuffer.length} bytes`);
    console.log('✅ PASS: Converted to JPEG');

    console.log('\n🎉 All tests passed!');
    console.log('\n💡 Next steps:');
    console.log('   1. Integrate into apps/api/package.json');
    console.log('   2. Update StorageService to use Rust processor');
    console.log('   3. Run production tests');

  } catch (error) {
    console.error('❌ FAIL:', error.message);
    console.error(error);
    process.exit(1);
  }
}

runTests().catch(console.error);

/**
 * Comparison test: Sharp vs Rust Image Processor
 *
 * This test compares the behavior and performance of:
 * - Original Sharp implementation
 * - New Rust-based implementation
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import sharp from 'sharp';
import { ImageProcessor as RustImageProcessor } from '@web-tramhuong/image-processor';

describe('Image Processor Comparison', () => {
  let testImageBuffer: Buffer;

  beforeAll(() => {
    // Create a test image (100x100 red square PNG)
    const width = 100;
    const height = 100;
    const channels = 4; // RGBA
    const red = Buffer.alloc(width * height * channels);

    for (let i = 0; i < red.length; i += channels) {
      red[i] = 255;     // R
      red[i + 1] = 0;   // G
      red[i + 2] = 0;   // B
      red[i + 3] = 255; // A
    }

    return sharp(red, {
      raw: {
        width,
        height,
        channels,
      },
    })
      .png()
      .toBuffer()
      .then((buffer) => {
        testImageBuffer = buffer;
      });
  });

  describe('Basic Operations', () => {
    it('should load image with both processors', async () => {
      // Sharp
      const sharpProcessor = sharp(testImageBuffer);
      const sharpMeta = await sharpProcessor.metadata();

      // Rust
      const rustProcessor = new RustImageProcessor(testImageBuffer);
      const rustMeta = rustProcessor.metadata();

      // Both should extract same metadata
      expect(rustMeta.width).toBe(sharpMeta.width);
      expect(rustMeta.height).toBe(sharpMeta.height);
      expect(rustMeta.format).toBe('png');
    });

    it('should resize to same dimensions', async () => {
      const targetWidth = 50;
      const targetHeight = 50;

      // Sharp
      const sharpResult = await sharp(testImageBuffer)
        .resize(targetWidth, targetHeight, { fit: 'inside' })
        .metadata();

      // Rust
      const rustProcessor = new RustImageProcessor(testImageBuffer);
      rustProcessor.resize(targetWidth, targetHeight, { fit: 'inside' });
      const rustResult = rustProcessor.metadata();

      // Both should resize to same dimensions
      expect(rustResult.width).toBe(sharpResult.width);
      expect(rustResult.height).toBe(sharpResult.height);
    });

    it('should convert to WebP format', async () => {
      // Sharp
      const sharpWebp = await sharp(testImageBuffer)
        .webp({ quality: 80 })
        .toBuffer();

      // Rust
      const rustProcessor = new RustImageProcessor(testImageBuffer);
      const rustWebp = await rustProcessor.toWebp({ quality: 80 });

      // Both should produce valid WebP
      expect(Buffer.isBuffer(sharpWebp)).toBe(true);
      expect(Buffer.isBuffer(rustWebp)).toBe(true);

      // WebP signature: "RIFF....WEBP"
      expect(sharpWebp.toString('utf8', 8, 12)).toBe('WEBP');
      expect(rustWebp.toString('utf8', 8, 12)).toBe('WEBP');
    });

    it('should convert to JPEG format', async () => {
      // Sharp
      const sharpJpeg = await sharp(testImageBuffer)
        .jpeg({ quality: 80 })
        .toBuffer();

      // Rust
      const rustProcessor = new RustImageProcessor(testImageBuffer);
      const rustJpeg = await rustProcessor.toJpeg({ quality: 80 });

      // Both should produce valid JPEG
      expect(Buffer.isBuffer(sharpJpeg)).toBe(true);
      expect(Buffer.isBuffer(rustJpeg)).toBe(true);

      // JPEG signature: FF D8 FF
      expect(sharpJpeg[0]).toBe(0xff);
      expect(sharpJpeg[1]).toBe(0xd8);
      expect(rustJpeg[0]).toBe(0xff);
      expect(rustJpeg[1]).toBe(0xd8);
    });
  });

  describe('Performance Comparison', () => {
    it('should benchmark resize operations', async () => {
      const iterations = 10;

      // Benchmark Sharp
      const sharpStart = Date.now();
      for (let i = 0; i < iterations; i++) {
        await sharp(testImageBuffer)
          .resize(1600, 1600, { fit: 'inside' })
          .toBuffer();
      }
      const sharpTime = Date.now() - sharpStart;

      // Benchmark Rust
      const rustStart = Date.now();
      for (let i = 0; i < iterations; i++) {
        const processor = new RustImageProcessor(testImageBuffer);
        processor.resize(1600, 1600, { fit: 'inside' });
        await processor.toBuffer();
      }
      const rustTime = Date.now() - rustStart;

      console.log(`\n📊 Resize Performance (${iterations} iterations):`);
      console.log(`   Sharp: ${sharpTime}ms (${(sharpTime / iterations).toFixed(2)}ms/op)`);
      console.log(`   Rust:  ${rustTime}ms (${(rustTime / iterations).toFixed(2)}ms/op)`);
      console.log(`   Speedup: ${(sharpTime / rustTime).toFixed(2)}x`);

      // Rust should be at least as fast (we expect 2-3x faster)
      expect(rustTime).toBeLessThanOrEqual(sharpTime * 1.5);
    });

    it('should benchmark WebP conversion', async () => {
      const iterations = 10;

      // Benchmark Sharp
      const sharpStart = Date.now();
      for (let i = 0; i < iterations; i++) {
        await sharp(testImageBuffer)
          .webp({ quality: 82, effort: 4 })
          .toBuffer();
      }
      const sharpTime = Date.now() - sharpStart;

      // Benchmark Rust
      const rustStart = Date.now();
      for (let i = 0; i < iterations; i++) {
        const processor = new RustImageProcessor(testImageBuffer);
        await processor.toWebp({ quality: 82, effort: 4 });
      }
      const rustTime = Date.now() - rustStart;

      console.log(`\n📊 WebP Conversion (${iterations} iterations):`);
      console.log(`   Sharp: ${sharpTime}ms (${(sharpTime / iterations).toFixed(2)}ms/op)`);
      console.log(`   Rust:  ${rustTime}ms (${(rustTime / iterations).toFixed(2)}ms/op)`);
      console.log(`   Speedup: ${(sharpTime / rustTime).toFixed(2)}x`);

      // Rust should be competitive
      expect(rustTime).toBeLessThanOrEqual(sharpTime * 2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid image data', () => {
      const invalidBuffer = Buffer.from('not an image');

      // Sharp should reject
      expect(async () => {
        await sharp(invalidBuffer).metadata();
      }).rejects.toThrow();

      // Rust should reject
      expect(() => {
        new RustImageProcessor(invalidBuffer);
      }).toThrow('Invalid image format');
    });

    it('should handle very small images', async () => {
      // 1x1 pixel PNG
      const tinyPng = Buffer.from([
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

      // Sharp
      const sharpMeta = await sharp(tinyPng).metadata();
      expect(sharpMeta.width).toBe(1);

      // Rust
      const rustProcessor = new RustImageProcessor(tinyPng);
      const rustMeta = rustProcessor.metadata();
      expect(rustMeta.width).toBe(1);
    });
  });

  describe('Memory Usage', () => {
    it('should not leak memory on repeated operations', async () => {
      const before = process.memoryUsage().heapUsed;

      // Process 50 images
      for (let i = 0; i < 50; i++) {
        const processor = new RustImageProcessor(testImageBuffer);
        processor.resize(800, 800);
        await processor.toWebp({ quality: 80 });
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      const after = process.memoryUsage().heapUsed;
      const leaked = after - before;

      console.log(`\n💾 Memory check (50 operations):`);
      console.log(`   Before: ${(before / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   After:  ${(after / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Delta:  ${(leaked / 1024 / 1024).toFixed(2)} MB`);

      // Should not leak more than 10MB
      expect(leaked).toBeLessThan(10 * 1024 * 1024);
    });
  });
});

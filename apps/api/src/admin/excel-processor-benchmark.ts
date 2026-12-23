/**
 * Benchmark Excel Processor Performance
 * Compares Rust vs ExcelJS for catalog import operations
 */

import { Workbook } from 'exceljs';
import * as rustProcessor from './excel-processor-wrapper';

interface BenchmarkResult {
  operation: string;
  exceljs: number;
  rust: number;
  speedup: string;
}

async function benchmarkParsing(): Promise<BenchmarkResult> {
  // Generate test workbook with 200 rows
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Products');

  // Headers
  sheet.addRow([
    'slug',
    'ten_san_pham',
    'danh_muc_slug',
    'gia',
    'so_luong',
    'mo_ta',
  ]);

  // 200 data rows (MAX_IMPORT_ROWS)
  for (let i = 1; i <= 200; i++) {
    sheet.addRow([
      `product-${i}`,
      `Sản phẩm ${i}`,
      'danh-muc-1',
      1000000 + i * 10000,
      Math.floor(Math.random() * 100),
      `Mô tả chi tiết cho sản phẩm số ${i}`,
    ]);
  }

  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());

  // Benchmark ExcelJS
  const exceljsStart = Date.now();
  const excelWorkbook = new Workbook();
  await excelWorkbook.xlsx.load(buffer as any);
  const excelSheet = excelWorkbook.worksheets[0];
  let excelRowCount = 0;
  excelSheet.eachRow(() => {
    excelRowCount++;
  });
  const exceljsTime = Date.now() - exceljsStart;

  // Benchmark Rust
  const rustStart = Date.now();
  const rustData = await rustProcessor.parseExcel(buffer, 'Products');
  const rustTime = Date.now() - rustStart;

  return {
    operation: 'Parse 200 rows',
    exceljs: exceljsTime,
    rust: rustTime,
    speedup: `${(exceljsTime / rustTime).toFixed(1)}x`,
  };
}

async function benchmarkGeneration(): Promise<BenchmarkResult> {
  const columns = [
    { header: 'slug', width: 24 },
    { header: 'ten_san_pham', width: 30 },
    { header: 'danh_muc_slug', width: 24 },
    { header: 'gia', width: 15 },
    { header: 'so_luong', width: 10 },
    { header: 'mo_ta', width: 42 },
  ];

  const rows = Array.from({ length: 200 }, (_, i) => ({
    values: [
      `product-${i + 1}`,
      `Sản phẩm ${i + 1}`,
      'danh-muc-1',
      String(1000000 + (i + 1) * 10000),
      String(Math.floor(Math.random() * 100)),
      `Mô tả chi tiết cho sản phẩm số ${i + 1}`,
    ],
  }));

  // Benchmark ExcelJS
  const exceljsStart = Date.now();
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Products');
  sheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.header,
    width: col.width,
  }));
  rows.forEach((row) => {
    sheet.addRow(row.values);
  });
  await workbook.xlsx.writeBuffer();
  const exceljsTime = Date.now() - exceljsStart;

  // Benchmark Rust
  const rustStart = Date.now();
  rustProcessor.generateExcel('Products', columns, rows);
  const rustTime = Date.now() - rustStart;

  return {
    operation: 'Generate 200 rows',
    exceljs: exceljsTime,
    rust: rustTime,
    speedup: `${(exceljsTime / rustTime).toFixed(1)}x`,
  };
}

async function benchmarkTemplate(): Promise<BenchmarkResult> {
  const columns = [
    { header: 'slug', width: 24 },
    { header: 'ten_san_pham', width: 30 },
    { header: 'danh_muc_slug', width: 48 },
    { header: 'gia', width: 15 },
    { header: 'so_luong', width: 10 },
    { header: 'mo_ta', width: 42 },
  ];

  const categories = Array.from({ length: 50 }, (_, i) => ({
    values: [
      `Danh mục ${i + 1}`,
      `danh-muc-${i + 1}`,
      i % 3 === 0 ? 'Đang ẩn' : 'Đang hiển thị',
      `Danh mục ${i + 1} [danh-muc-${i + 1}]`,
    ],
  }));

  // Benchmark ExcelJS
  const exceljsStart = Date.now();
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('San pham');
  sheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.header,
    width: col.width,
  }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE7E6E6' },
  };
  const reference = workbook.addWorksheet('Danh muc hien co');
  categories.forEach((cat) => {
    reference.addRow(cat.values);
  });
  await workbook.xlsx.writeBuffer();
  const exceljsTime = Date.now() - exceljsStart;

  // Benchmark Rust
  const rustStart = Date.now();
  rustProcessor.generateTemplate(
    'San pham',
    columns,
    'Danh muc hien co',
    categories,
  );
  const rustTime = Date.now() - rustStart;

  return {
    operation: 'Generate template with 50 categories',
    exceljs: exceljsTime,
    rust: rustTime,
    speedup: `${(exceljsTime / rustTime).toFixed(1)}x`,
  };
}

export async function runBenchmark(): Promise<void> {
  console.log('\n=== Excel Processor Benchmark ===\n');

  const results: BenchmarkResult[] = [];

  console.log('Running parsing benchmark...');
  results.push(await benchmarkParsing());

  console.log('Running generation benchmark...');
  results.push(await benchmarkGeneration());

  console.log('Running template benchmark...');
  results.push(await benchmarkTemplate());

  console.log('\nResults:');
  console.log('─'.repeat(70));
  console.log(
    'Operation'.padEnd(40),
    'ExcelJS'.padEnd(10),
    'Rust'.padEnd(10),
    'Speedup',
  );
  console.log('─'.repeat(70));

  results.forEach((result) => {
    console.log(
      result.operation.padEnd(40),
      `${result.exceljs}ms`.padEnd(10),
      `${result.rust}ms`.padEnd(10),
      result.speedup,
    );
  });

  console.log('─'.repeat(70));
  console.log('\nNote: Enable Rust with USE_RUST_EXCEL=true environment variable');
  console.log('');
}

// Run if executed directly
if (require.main === module) {
  runBenchmark()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Benchmark failed:', error);
      process.exit(1);
    });
}

import { readFileSync, writeFileSync } from 'fs';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { parseExcel, getExcelMetadata, generateExcel, generateTemplate } = require('./index.js');

console.log('Excel Processor Test\n');

// Test 1: Generate simple Excel
console.log('Test 1: Generate simple Excel file...');
try {
  const buffer = generateExcel(
    'Test Sheet',
    [
      { header: 'Name', width: 20 },
      { header: 'Age', width: 10 },
      { header: 'Email', width: 30 },
    ],
    [
      { values: ['John Doe', '30', 'john@example.com'] },
      { values: ['Jane Smith', '25', 'jane@example.com'] },
      { values: ['Bob Johnson', '35', 'bob@example.com'] },
    ]
  );
  writeFileSync('test-output.xlsx', buffer);
  console.log('✓ Generated test-output.xlsx\n');
} catch (error) {
  console.error('✗ Error generating Excel:', error);
  process.exit(1);
}

// Test 2: Parse the generated Excel
console.log('Test 2: Parse generated Excel file...');
try {
  const buffer = readFileSync('test-output.xlsx');
  const data = parseExcel(buffer, 'Test Sheet');

  console.log('  Sheet name:', data.name);
  console.log('  Rows:', data.rowCount);
  console.log('  Columns:', data.colCount);
  console.log('  First row cells:', data.rows[0].cells.map(c => c.value));
  console.log('  Second row cells:', data.rows[1].cells.map(c => c.value));
  console.log('✓ Parsed successfully\n');
} catch (error) {
  console.error('✗ Error parsing Excel:', error);
  process.exit(1);
}

// Test 3: Get metadata
console.log('Test 3: Get Excel metadata...');
try {
  const buffer = readFileSync('test-output.xlsx');
  const metadata = getExcelMetadata(buffer);

  console.log('  Sheet count:', metadata.sheetCount);
  console.log('  Sheet names:', metadata.sheetNames);
  console.log('✓ Metadata retrieved\n');
} catch (error) {
  console.error('✗ Error getting metadata:', error);
  process.exit(1);
}

// Test 4: Generate template with validation
console.log('Test 4: Generate template with validation...');
try {
  const buffer = generateTemplate(
    'Product Import',
    [
      { header: 'Product Name', width: 30 },
      { header: 'Category', width: 20 },
      { header: 'Price', width: 15 },
      { header: 'Stock', width: 10 },
    ],
    'Categories',
    [
      { values: ['Electronics'] },
      { values: ['Books'] },
      { values: ['Clothing'] },
      { values: ['Food'] },
    ]
  );
  writeFileSync('test-template.xlsx', buffer);
  console.log('✓ Generated test-template.xlsx with validation sheet\n');
} catch (error) {
  console.error('✗ Error generating template:', error);
  process.exit(1);
}

// Test 5: Performance test - parse large file
console.log('Test 5: Performance test - generate and parse larger file...');
try {
  const startGen = Date.now();

  // Generate 200 rows (max import limit)
  const rows = [];
  for (let i = 1; i <= 200; i++) {
    rows.push({
      values: [
        `Product ${i}`,
        `Category ${(i % 10) + 1}`,
        `${(Math.random() * 1000).toFixed(2)}`,
        `${Math.floor(Math.random() * 100)}`,
        `Description for product ${i}`,
      ],
    });
  }

  const buffer = generateExcel(
    'Products',
    [
      { header: 'Name', width: 30 },
      { header: 'Category', width: 20 },
      { header: 'Price', width: 15 },
      { header: 'Stock', width: 10 },
      { header: 'Description', width: 50 },
    ],
    rows
  );

  const genTime = Date.now() - startGen;
  writeFileSync('test-large.xlsx', buffer);
  console.log(`  Generated 200 rows in ${genTime}ms`);

  // Parse it back
  const startParse = Date.now();
  const data = parseExcel(buffer, 'Products');
  const parseTime = Date.now() - startParse;

  console.log(`  Parsed ${data.rowCount} rows in ${parseTime}ms`);
  console.log(`✓ Performance test completed\n`);
} catch (error) {
  console.error('✗ Error in performance test:', error);
  process.exit(1);
}

console.log('All tests passed! ✓');

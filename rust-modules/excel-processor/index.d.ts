export interface CellValue {
  value: string | null;
  formula: string | null;
  link: string | null;
  number: number | null;
  is_empty: boolean;
}

export interface RowData {
  row_number: number;
  cells: CellValue[];
}

export interface WorksheetData {
  name: string;
  rows: RowData[];
  row_count: number;
  col_count: number;
}

export interface WorkbookMetadata {
  sheet_count: number;
  sheet_names: string[];
}

export interface ColumnDef {
  header: string;
  width?: number;
  format?: string;
}

export interface WriteRowData {
  values: (string | number | null)[];
}

/**
 * Parse Excel file and extract worksheet data
 */
export function parseExcel(
  buffer: Buffer,
  sheetName?: string,
): WorksheetData;

/**
 * Get Excel file metadata (sheet names, counts)
 */
export function getExcelMetadata(buffer: Buffer): WorkbookMetadata;

/**
 * Generate simple Excel file
 */
export function generateExcel(
  sheetName: string,
  columns: ColumnDef[],
  rows: WriteRowData[],
): Buffer;

/**
 * Generate Excel template with validation sheet
 */
export function generateTemplate(
  sheetName: string,
  columns: ColumnDef[],
  validationSheet?: string,
  validationData?: WriteRowData[],
): Buffer;

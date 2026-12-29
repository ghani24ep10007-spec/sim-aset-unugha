import { SimAsetRecord } from './supabaseSimaset';

export const ASSET_CODE_REGEX = /^UNUGHA-AST-\d{4}-[A-Z0-9]{4,6}$/;

export function generateCandidateAssetCode(year?: number): string {
  const targetYear = year && year >= 2000 && year <= 2100 ? year : new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(4);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < arr.length; i += 1) {
      suffix += alphabet[arr[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `UNUGHA-AST-${targetYear}-${suffix}`;
}

// Mitigasi CSV/Excel Formula Injection (CWE-1236)
export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n/g, ' ').replace(/\n/g, ' ');
  const trimmedStart = str.replace(/^\s+/, '');
  if (/^[=+\-@\t\r]/.test(str) || /^[=+\-@\t\r]/.test(trimmedStart)) {
    return `'${str}`;
  }
  return str;
}

function escapeCsvField(value: unknown): string {
  const safe = sanitizeSpreadsheetCell(value);
  return `"${safe.replace(/"/g, '""')}"`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSafeCsvWithBom(rows: SimAsetRecord[]): string {
  const headers = [
    'Kode Aset',
    'Nama Aset',
    'Kategori',
    'Lokasi',
    'Unit Pemilik',
    'Kondisi',
    'Tahun Perolehan',
    'Nilai Perolehan (IDR)',
    'Catatan',
    'Waktu Input',
  ];
  const lines: string[] = [headers.map(escapeCsvField).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.asset_code,
        r.asset_name,
        r.category,
        r.location,
        r.unit_owner,
        r.condition,
        r.acquisition_year,
        r.acquisition_value,
        r.notes || '',
        r.created_at || '',
      ]
        .map(escapeCsvField)
        .join(',')
    );
  }
  return '\uFEFF' + lines.join('\r\n');
}

export function buildExcelXmlWorkbook(rows: SimAsetRecord[]): string {
  const headers = [
    'Kode Aset',
    'Nama Aset',
    'Kategori',
    'Lokasi',
    'Unit Pemilik',
    'Kondisi',
    'Tahun Perolehan',
    'Nilai Perolehan (IDR)',
    'Catatan',
    'Waktu Input',
  ];
  const headerXml = headers
    .map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
    .join('');

  const bodyXml = rows
    .map((r) => {
      const cells = [
        { t: 'String', v: sanitizeSpreadsheetCell(r.asset_code) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.asset_name) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.category) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.location) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.unit_owner) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.condition) },
        { t: 'Number', v: String(Number(r.acquisition_year) || 0) },
        { t: 'Number', v: String(Number(r.acquisition_value) || 0) },
        { t: 'String', v: sanitizeSpreadsheetCell(r.notes || '') },
        { t: 'String', v: sanitizeSpreadsheetCell(r.created_at || '') },
      ];
      return `<Row>${cells
        .map((c) => `<Cell><Data ss:Type="${c.t}">${escapeXml(c.v)}</Data></Cell>`)
        .join('')}</Row>`;
    })
    .join('');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    '<Worksheet ss:Name="SIM_Aset_UNUGHA">',
    `<Table><Row>${headerXml}</Row>${bodyXml}</Table>`,
    '</Worksheet>',
    '</Workbook>',
  ].join('');
}

export function triggerBrowserDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}
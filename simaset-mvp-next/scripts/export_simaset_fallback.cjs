const fs = require("fs");
const path = require("path");

const COLS = [
  ["asset_code", "Kode Aset", "str"],
  ["asset_name", "Nama Aset", "str"],
  ["category", "Kategori", "str"],
  ["location", "Lokasi", "str"],
  ["unit_owner", "Unit Pemilik", "str"],
  ["condition", "Kondisi", "str"],
  ["acquisition_year", "Tahun Perolehan", "num"],
  ["acquisition_value", "Nilai Perolehan (IDR)", "num"],
  ["notes", "Catatan", "str"],
  ["created_at", "Waktu Input", "str"],
];

function sanitize(v) {
  if (v === null || v === undefined) return "";
  const s = String(v).replace(/\r\n/g, " ").replace(/\n/g, " ");
  const st = s.replace(/^\s+/, "");
  return /^[=+\-@\t\r]/.test(s) || /^[=+\-@\t\r]/.test(st) ? "'" + s : s;
}
function csvCell(v) {
  return '"' + sanitize(v).replace(/"/g, '""') + '"';
}
function xmlEsc(v) {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

const rows = [
  {
    asset_code: "UNUGHA-AST-2026-SI01",
    asset_name: "Proyektor Epson EB-X500",
    category: "Proyektor & Audio Visual",
    location: "Lab Sistem Informasi FMIKOM",
    unit_owner: "Prodi Sistem Informasi UNUGHA",
    condition: "BAIK",
    acquisition_year: 2026,
    acquisition_value: 6850000,
    notes: "=SUM(1,2) terproteksi dari CSV formula injection",
    created_at: new Date().toISOString().slice(0, 19),
  },
];

const projExports = path.join(__dirname, "..", "exports");
const srvExports = "E:\\Server\\exports\\simaset";
fs.mkdirSync(projExports, { recursive: true });
fs.mkdirSync(srvExports, { recursive: true });

const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15);
const csvName = "simaset_unugha_" + stamp + ".csv";
const xlsName = "simaset_unugha_" + stamp + ".xls";

const csvLines = [COLS.map((c) => csvCell(c[1])).join(",")];
for (const r of rows) {
  csvLines.push(COLS.map((c) => csvCell(r[c[0]])).join(","));
}
const csvData = "\uFEFF" + csvLines.join("\r\n");

const hdrXml = COLS.map((c) => `<Cell><Data ss:Type="String">${xmlEsc(c[1])}</Data></Cell>`).join("");
const bodyXml = rows.map((r) => {
  const cells = COLS.map((c) => {
    if (c[2] === "num") return `<Cell><Data ss:Type="Number">${Number(r[c[0]]) || 0}</Data></Cell>`;
    return `<Cell><Data ss:Type="String">${xmlEsc(sanitize(r[c[0]]))}</Data></Cell>`;
  }).join("");
  return `<Row>${cells}</Row>`;
}).join("\n   ");

const xlsData = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<?mso-application progid="Excel.Sheet"?>',
  '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
  ' <Worksheet ss:Name="SIM_Aset_UNUGHA">',
  "  <Table>",
  "   <Row>" + hdrXml + "</Row>",
  "   " + bodyXml,
  "  </Table>",
  " </Worksheet>",
  "</Workbook>",
].join("\n") + "\n";

fs.writeFileSync(path.join(projExports, csvName), csvData, "utf8");
fs.writeFileSync(path.join(projExports, xlsName), xlsData, "utf8");
fs.copyFileSync(path.join(projExports, csvName), path.join(srvExports, csvName));
fs.copyFileSync(path.join(projExports, xlsName), path.join(srvExports, xlsName));

console.log("[OK] Fallback Engine : Node.js CSV/Excel");
console.log("[OK] CSV             : " + path.join(srvExports, csvName));
console.log("[OK] Excel           : " + path.join(srvExports, xlsName));
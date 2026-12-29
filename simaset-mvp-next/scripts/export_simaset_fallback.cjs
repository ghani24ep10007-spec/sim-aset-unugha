const fs = require("fs");
const https = require("https");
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

function loadEnv(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const raw of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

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

function fetchSupabaseLive(url, anonKey, schema) {
  return new Promise((resolve, reject) => {
    const endpoint = new URL(url.replace(/\/+$/, "") + "/rest/v1/simaset_assets?select=*");
    const req = https.request(
      endpoint,
      {
        method: "GET",
        timeout: 12000,
        headers: {
          apikey: anonKey,
          Authorization: "Bearer " + anonKey,
          "Accept-Profile": schema,
          Range: "0-999",
          Accept: "application/json",
        },
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
              const parsed = JSON.parse(body);
              resolve(Array.isArray(parsed) ? parsed : []);
            } catch (e) {
              reject(e);
            }
          } else {
            reject(new Error("HTTP " + res.statusCode + " " + body.slice(0, 120)));
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(new Error("Timeout")); });
    req.end();
  });
}

async function run() {
  const projectRoot = path.join(__dirname, "..");
  const envLocal = loadEnv(path.join(projectRoot, ".env.local"));
  const supaUrl = envLocal.NEXT_PUBLIC_SUPABASE_URL || "";
  const supaAnon = envLocal.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  const schema = envLocal.NEXT_PUBLIC_SIMASET_SCHEMA || "akademik";

  let rows = [];
  let sourceMode = "DEMO_OFFLINE_SAFE";

  if (supaUrl.startsWith("https://") && !supaUrl.includes("YOUR_PROJECT_REF") && supaAnon) {
    try {
      const liveRows = await fetchSupabaseLive(supaUrl, supaAnon, schema);
      if (liveRows.length > 0) {
        rows = liveRows;
        sourceMode = "SUPABASE_LIVE_" + schema.toUpperCase();
      } else {
        sourceMode = "SUPABASE_CONNECTED_EMPTY_TABLE";
      }
    } catch (err) {
      console.log("[INFO] Pull Supabase live dilewati (" + err.message + "); memakai sampel uji.");
    }
  }

  if (rows.length === 0) {
    rows = [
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
  }

  const projExports = path.join(projectRoot, "exports");
  const srvExports = "E:\\Server\\exports\\simaset";
  fs.mkdirSync(projExports, { recursive: true });
  fs.mkdirSync(srvExports, { recursive: true });

  // Fixed: hapus titik milidetik ISO sehingga tidak pernah menghasilkan ..csv / ..xls
  const stamp = new Date().toISOString().replace(/[-:T.]/g, "").slice(0, 14);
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

  console.log("[OK] Engine  : Node.js CSV/Excel (Zero-Dependency)");
  console.log("[OK] Sumber  : " + sourceMode + " | Baris: " + rows.length);
  console.log("[OK] CSV     : " + path.join(srvExports, csvName));
  console.log("[OK] Excel   : " + path.join(srvExports, xlsName));
}

run().catch((err) => {
  console.error("[ERROR]", err);
  process.exit(1);
});
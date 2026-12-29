import csv
import datetime
import json
import os
import shutil
import ssl
import sys
import urllib.request
from xml.sax.saxutils import escape

COLUMNS = [
    ("asset_code", "Kode Aset", "str"),
    ("asset_name", "Nama Aset", "str"),
    ("category", "Kategori", "str"),
    ("location", "Lokasi", "str"),
    ("unit_owner", "Unit Pemilik", "str"),
    ("condition", "Kondisi", "str"),
    ("acquisition_year", "Tahun Perolehan", "num"),
    ("acquisition_value", "Nilai Perolehan (IDR)", "num"),
    ("notes", "Catatan", "str"),
    ("created_at", "Waktu Input", "str"),
]

DANGEROUS_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def load_env(path):
    out = {}
    if not path or not os.path.isfile(path):
        return out
    with open(path, "r", encoding="utf-8", errors="ignore") as fh:
        for raw in fh:
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def sanitize_cell(val):
    if val is None:
        return ""
    s = str(val).replace("\r\n", " ").replace("\n", " ")
    st = s.lstrip(" ")
    if s.startswith(DANGEROUS_PREFIXES) or st.startswith(DANGEROUS_PREFIXES):
        return "'" + s
    return s


def fetch_live(url, key, schema):
    endpoint = url.rstrip("/") + "/rest/v1/simaset_assets?select=*"
    req = urllib.request.Request(endpoint, method="GET")
    req.add_header("apikey", key)
    req.add_header("Authorization", "Bearer " + key)
    req.add_header("Accept-Profile", schema)
    req.add_header("Range", "0-999")
    req.add_header("Accept", "application/json")
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=12, context=ctx) as resp:
        return json.loads(resp.read().decode("utf-8"))


def write_csv(rows, out_path):
    with open(out_path, "w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh, quoting=csv.QUOTE_ALL)
        writer.writerow([label for _, label, _ in COLUMNS])
        for row in rows:
            rec = []
            for key, _, kind in COLUMNS:
                val = row.get(key, "")
                if kind == "num":
                    try:
                        rec.append(int(float(val)) if val not in ("", None) else 0)
                    except Exception:
                        rec.append(0)
                else:
                    rec.append(sanitize_cell(val))
            writer.writerow(rec)


def write_excel(rows, base_path):
    try:
        import openpyxl  # type: ignore
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "SIM_Aset_UNUGHA"
        ws.append([label for _, label, _ in COLUMNS])
        for row in rows:
            rec = []
            for key, _, kind in COLUMNS:
                val = row.get(key, "")
                if kind == "num":
                    try:
                        rec.append(int(float(val)) if val not in ("", None) else 0)
                    except Exception:
                        rec.append(0)
                else:
                    rec.append(sanitize_cell(val))
            ws.append(rec)
        xlsx_path = base_path + ".xlsx"
        wb.save(xlsx_path)
        return xlsx_path, "openpyxl (.xlsx)"
    except Exception:
        xls_path = base_path + ".xls"
        hdr = "".join('<Cell><Data ss:Type="String">{}</Data></Cell>'.format(escape(l)) for _, l, _ in COLUMNS)
        xml_rows = ["<Row>" + hdr + "</Row>"]
        for row in rows:
            cells = []
            for key, _, kind in COLUMNS:
                val = row.get(key, "")
                if kind == "num":
                    try:
                        num = str(int(float(val))) if val not in ("", None) else "0"
                    except Exception:
                        num = "0"
                    cells.append('<Cell><Data ss:Type="Number">{}</Data></Cell>'.format(num))
                else:
                    cells.append('<Cell><Data ss:Type="String">{}</Data></Cell>'.format(escape(sanitize_cell(val))))
            xml_rows.append("<Row>" + "".join(cells) + "</Row>")
        doc = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<?mso-application progid="Excel.Sheet"?>',
            '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
            ' <Worksheet ss:Name="SIM_Aset_UNUGHA">',
            "  <Table>",
        ]
        doc.extend("   " + r for r in xml_rows)
        doc.extend(["  </Table>", " </Worksheet>", "</Workbook>"])
        with open(xls_path, "w", encoding="utf-8") as fh:
            fh.write("\n".join(doc) + "\n")
        return xls_path, "stdlib SpreadsheetML (.xls)"


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)
    proj_exports = os.path.join(project_root, "exports")
    srv_exports = r"E:\Server\exports\simaset"
    os.makedirs(proj_exports, exist_ok=True)
    os.makedirs(srv_exports, exist_ok=True)

    env_local = load_env(os.path.join(project_root, ".env.local"))
    env_vault = load_env(r"E:\Server\Integration\supabase-master.env")

    url = env_local.get("NEXT_PUBLIC_SUPABASE_URL") or env_vault.get("NEXT_PUBLIC_SUPABASE_URL") or env_vault.get("SUPABASE_URL", "")
    key = env_local.get("NEXT_PUBLIC_SUPABASE_ANON_KEY") or env_vault.get("NEXT_PUBLIC_SUPABASE_ANON_KEY") or env_vault.get("SUPABASE_ANON_KEY", "")
    schema = env_local.get("NEXT_PUBLIC_SIMASET_SCHEMA", "akademik")

    rows = []
    mode = "DEMO_OFFLINE_SAFE"
    if url.startswith("https://") and ("YOUR_PROJECT_REF" not in url) and key:
        try:
            data = fetch_live(url, key, schema)
            if isinstance(data, list) and len(data) > 0:
                rows = data
                mode = "SUPABASE_LIVE_" + schema.upper()
            else:
                mode = "SUPABASE_CONNECTED_EMPTY_TABLE"
        except Exception as exc:
            print("[INFO] Pull Supabase dilewati (" + str(exc) + "); menggunakan sampel uji aman.")

    if not rows:
        now_s = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
        rows = [
            {
                "asset_code": "UNUGHA-AST-2026-SI01",
                "asset_name": "Proyektor Epson EB-X500",
                "category": "Proyektor & Audio Visual",
                "location": "Lab Sistem Informasi FMIKOM",
                "unit_owner": "Prodi Sistem Informasi UNUGHA",
                "condition": "BAIK",
                "acquisition_year": 2026,
                "acquisition_value": 6850000,
                "notes": "=SUM(1,2) terproteksi dari CSV formula injection",
                "created_at": now_s,
            }
        ]

    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    base = os.path.join(proj_exports, "simaset_unugha_" + stamp)
    csv_path = base + ".csv"
    write_csv(rows, csv_path)
    excel_path, engine = write_excel(rows, base)

    shutil.copy2(csv_path, os.path.join(srv_exports, os.path.basename(csv_path)))
    shutil.copy2(excel_path, os.path.join(srv_exports, os.path.basename(excel_path)))

    print("[OK] Engine  : Python 3 (" + engine + ")")
    print("[OK] Sumber  : " + mode + " | Baris: " + str(len(rows)))
    print("[OK] CSV     : " + os.path.join(srv_exports, os.path.basename(csv_path)))
    print("[OK] Excel   : " + os.path.join(srv_exports, os.path.basename(excel_path)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
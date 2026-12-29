'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AssetCondition,
  SIMASET_SCHEMA,
  SimAsetRecord,
  isSupabaseConfigured,
  simasetTable,
} from '../lib/supabaseSimaset';
import {
  ASSET_CODE_REGEX,
  buildExcelXmlWorkbook,
  buildSafeCsvWithBom,
  formatIdr,
  generateCandidateAssetCode,
  triggerBrowserDownload,
} from '../lib/assetUtils';

const CATEGORIES = [
  'Komputer & Perangkat TI',
  'Jaringan & Server',
  'Proyektor & Audio Visual',
  'Furnitur & Ruang Kelas',
  'Peralatan Laboratorium',
  'Kendaraan Operasional',
];

const CONDITIONS: AssetCondition[] = ['BAIK', 'RUSAK_RINGAN', 'RUSAK_BERAT', 'PERBAIKAN'];

export default function SimAsetManager() {
  const currentYear = new Date().getFullYear();

  const [assets, setAssets] = useState<SimAsetRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [checkingCode, setCheckingCode] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err' | 'warn'; text: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [assetCode, setAssetCode] = useState<string>('');
  const [assetName, setAssetName] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [location, setLocation] = useState<string>('Lab Sistem Informasi FMIKOM');
  const [unitOwner, setUnitOwner] = useState<string>('Prodi Sistem Informasi UNUGHA');
  const [condition, setCondition] = useState<AssetCondition>('BAIK');
  const [acquisitionYear, setAcquisitionYear] = useState<number>(currentYear);
  const [acquisitionValue, setAcquisitionValue] = useState<string>('0');
  const [notes, setNotes] = useState<string>('');

  const [selectedForQr, setSelectedForQr] = useState<SimAsetRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const loadAssets = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setStatusMsg({
        type: 'warn',
        text: 'Konfigurasi NEXT_PUBLIC_SUPABASE_URL / ANON_KEY di .env.local belum diisi. Mode pratinjau lokal aktif.',
      });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await simasetTable()
        .select('*')
        .order('created_at', { ascending: false })
        .limit(250);

      if (error) {
        setStatusMsg({
          type: 'err',
          text: `Gagal memuat ${SIMASET_SCHEMA}.simaset_assets: ${error.message} (Pastikan schema '${SIMASET_SCHEMA}' diekspos di Supabase API & RLS mengizinkan SELECT).`,
        });
      } else {
        setAssets((data as SimAsetRecord[]) || []);
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: `Koneksi Supabase gagal: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const checkCodeUnique = useCallback(
    async (candidate: string): Promise<boolean> => {
      if (assets.some((a) => a.asset_code.toUpperCase() === candidate.toUpperCase())) {
        return false;
      }
      if (!isSupabaseConfigured) return true;
      const { data, error } = await simasetTable()
        .select('asset_code')
        .eq('asset_code', candidate)
        .maybeSingle();
      if (error) return true;
      return !data;
    },
    [assets]
  );

  const handleGenerateUniqueCode = useCallback(async () => {
    setCheckingCode(true);
    try {
      let chosen = generateCandidateAssetCode(acquisitionYear);
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const candidate = generateCandidateAssetCode(acquisitionYear);
        const isUnique = await checkCodeUnique(candidate);
        if (isUnique) {
          chosen = candidate;
          break;
        }
      }
      setAssetCode(chosen);
    } finally {
      setCheckingCode(false);
    }
  }, [acquisitionYear, checkCodeUnique]);

  useEffect(() => {
    setAssetCode(generateCandidateAssetCode(currentYear));
    void loadAssets();
  }, [currentYear, loadAssets]);

  const previewRecord: SimAsetRecord = useMemo(() => {
    if (selectedForQr) return selectedForQr;
    return {
      asset_code: assetCode || `UNUGHA-AST-${currentYear}-DEMO`,
      asset_name: assetName || 'Draft Aset Baru UNUGHA',
      category,
      location: location || '-',
      unit_owner: unitOwner || '-',
      condition,
      acquisition_year: acquisitionYear,
      acquisition_value: Number(acquisitionValue) || 0,
      notes,
    };
  }, [
    selectedForQr,
    assetCode,
    assetName,
    category,
    location,
    unitOwner,
    condition,
    acquisitionYear,
    acquisitionValue,
    notes,
    currentYear,
  ]);

  useEffect(() => {
    let active = true;
    const payload = JSON.stringify({
      code: previewRecord.asset_code,
      name: previewRecord.asset_name,
      loc: previewRecord.location,
      cond: previewRecord.condition,
      org: 'UNUGHA-SI',
    });
    QRCode.toDataURL(payload, { width: 220, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [previewRecord]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);

    const cleanCode = assetCode.trim().toUpperCase();
    const cleanName = assetName.trim();
    const cleanLoc = location.trim();
    const cleanOwner = unitOwner.trim();
    const numericVal = Number(acquisitionValue);

    if (!ASSET_CODE_REGEX.test(cleanCode)) {
      setStatusMsg({
        type: 'err',
        text: 'Format Kode Aset wajib UNUGHA-AST-YYYY-XXXX (contoh: UNUGHA-AST-2026-K9M2).',
      });
      return;
    }
    if (cleanName.length < 3) {
      setStatusMsg({ type: 'err', text: 'Nama Aset minimal 3 karakter.' });
      return;
    }
    if (cleanLoc.length < 2 || cleanOwner.length < 2) {
      setStatusMsg({ type: 'err', text: 'Lokasi dan Unit Pemilik wajib diisi.' });
      return;
    }
    if (Number.isNaN(numericVal) || numericVal < 0) {
      setStatusMsg({ type: 'err', text: 'Nilai perolehan harus berupa angka >= 0.' });
      return;
    }

    setSubmitting(true);
    try {
      const unique = await checkCodeUnique(cleanCode);
      if (!unique) {
        setStatusMsg({
          type: 'err',
          text: `Kode aset ${cleanCode} sudah terdaftar. Klik Generate Unik untuk membuat kode baru.`,
        });
        return;
      }

      const newRecord: SimAsetRecord = {
        asset_code: cleanCode,
        asset_name: cleanName,
        category,
        location: cleanLoc,
        unit_owner: cleanOwner,
        condition,
        acquisition_year: Number(acquisitionYear) || currentYear,
        acquisition_value: numericVal,
        notes: notes.trim() || null,
      };

      if (!isSupabaseConfigured) {
        const localSaved: SimAsetRecord = {
          ...newRecord,
          id: `local-${Date.now()}`,
          created_at: new Date().toISOString(),
        };
        setAssets((prev) => [localSaved, ...prev]);
        setSelectedForQr(localSaved);
        setStatusMsg({
          type: 'warn',
          text: `Tersimpan di memori lokal (${cleanCode}). Isi .env.local untuk sinkron ke Supabase ${SIMASET_SCHEMA}.simaset_assets.`,
        });
      } else {
        const { data, error } = await simasetTable()
          .insert([newRecord])
          .select()
          .single();

        if (error) {
          setStatusMsg({
            type: 'err',
            text: `Insert ditolak Supabase/RLS: ${error.message}. Pastikan user sudah login & policy INSERT aktif di ${SIMASET_SCHEMA}.simaset_assets.`,
          });
          return;
        }
        const saved = (data as SimAsetRecord) || newRecord;
        setAssets((prev) => [saved, ...prev]);
        setSelectedForQr(saved);
        setStatusMsg({
          type: 'ok',
          text: `Aset ${saved.asset_code} berhasil diregistrasi ke ${SIMASET_SCHEMA}.simaset_assets.`,
        });
      }

      setAssetName('');
      setNotes('');
      setAcquisitionValue('0');
      setAssetCode(generateCandidateAssetCode(acquisitionYear));
    } finally {
      setSubmitting(false);
    }
  }

  const filteredAssets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((a) =>
      `${a.asset_code} ${a.asset_name} ${a.category} ${a.location} ${a.unit_owner}`
        .toLowerCase()
        .includes(q)
    );
  }, [assets, searchTerm]);

  function handleExportCsv() {
    const rows = filteredAssets.length > 0 ? filteredAssets : [previewRecord];
    const stamp = new Date().toISOString().slice(0, 10);
    const csv = buildSafeCsvWithBom(rows);
    triggerBrowserDownload(csv, `simaset-unugha-${stamp}.csv`, 'text/csv;charset=utf-8;');
  }

  function handleExportExcel() {
    const rows = filteredAssets.length > 0 ? filteredAssets : [previewRecord];
    const stamp = new Date().toISOString().slice(0, 10);
    const xml = buildExcelXmlWorkbook(rows);
    triggerBrowserDownload(
      xml,
      `simaset-unugha-${stamp}.xls`,
      'application/vnd.ms-excel;charset=utf-8;'
    );
  }

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 16px', fontFamily: 'system-ui, sans-serif', color: '#0f172a' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-label-only {
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
            max-width: 390px !important;
            margin: 0 auto !important;
            page-break-inside: avoid;
          }
          body { background: #ffffff !important; color: #000000 !important; }
        }
      `}</style>

      <header className="no-print" style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>
            SIM Aset UNUGHA - Registrasi, Label QR & Ekspor
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>
            Target DB: Supabase <strong>{SIMASET_SCHEMA}.simaset_assets</strong> (RLS Protected)
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            onClick={handleExportCsv}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #0f766e', background: '#0f766e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            Ekspor CSV (UTF-8 BOM)
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            Ekspor Excel (.xls)
          </button>
          <button
            type="button"
            onClick={() => void loadAssets()}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 600, cursor: 'pointer' }}
          >
            {loading ? 'Memuat...' : 'Muat Ulang'}
          </button>
        </div>
      </header>

      {statusMsg && (
        <div
          className="no-print"
          style={{
            padding: '12px 14px',
            borderRadius: 10,
            marginBottom: 16,
            fontSize: 14,
            fontWeight: 600,
            background: statusMsg.type === 'ok' ? '#ecfdf5' : statusMsg.type === 'warn' ? '#fffbeb' : '#fef2f2',
            border: `1px solid ${statusMsg.type === 'ok' ? '#10b981' : statusMsg.type === 'warn' ? '#f59e0b' : '#ef4444'}`,
            color: statusMsg.type === 'ok' ? '#065f46' : statusMsg.type === 'warn' ? '#92400e' : '#991b1b',
          }}
        >
          {statusMsg.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, alignItems: 'start' }}>
        <section className="no-print" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 18, fontWeight: 700 }}>
            Form Registrasi Aset Baru
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Kode Aset Unik</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={assetCode}
                  onChange={(e) => setAssetCode(e.target.value.toUpperCase())}
                  required
                  placeholder="UNUGHA-AST-2026-XXXX"
                  style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: 'monospace', fontWeight: 700 }}
                />
                <button
                  type="button"
                  disabled={checkingCode}
                  onClick={() => void handleGenerateUniqueCode()}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #0f172a', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  {checkingCode ? 'Cek...' : 'Generate Unik'}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Nama Aset</label>
              <input
                type="text"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                required
                placeholder="Contoh: Proyektor Epson EB-X500"
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Kondisi</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as AssetCondition)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                >
                  {CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>{cond}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Lokasi Ruangan</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Unit Pemilik</label>
                <input
                  type="text"
                  value={unitOwner}
                  onChange={(e) => setUnitOwner(e.target.value)}
                  required
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Tahun Perolehan</label>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={acquisitionYear}
                  onChange={(e) => setAcquisitionYear(Number(e.target.value))}
                  required
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Nilai Perolehan (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={acquisitionValue}
                  onChange={(e) => setAcquisitionValue(e.target.value)}
                  required
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Catatan Tambahan</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nomor seri, sumber dana, atau keterangan garansi..."
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#047857', color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}
            >
              {submitting ? 'Menyimpan ke Supabase...' : 'Simpan & Daftarkan Aset'}
            </button>
          </form>
        </section>

        <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Preview Cetak Label QR
            </h2>
            <div style={{ display: 'flex', gap: 8 }}>
              {selectedForQr && (
                <button
                  type="button"
                  onClick={() => setSelectedForQr(null)}
                  style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                >
                  Mode Draft
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                Cetak Label (Print)
              </button>
            </div>
          </div>

          <div
            className="print-label-only"
            style={{
              border: '2px dashed #0f766e',
              borderRadius: 12,
              padding: 16,
              background: '#f8fafc',
              display: 'flex',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div style={{ background: '#ffffff', padding: 8, borderRadius: 8, border: '1px solid #cbd5e1', flexShrink: 0 }}>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`QR ${previewRecord.asset_code}`} style={{ width: 132, height: 132, display: 'block' }} />
              ) : (
                <div style={{ width: 132, height: 132, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                  Membuat QR...
                </div>
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#0f766e', letterSpacing: '0.06em' }}>
                INVENTARIS RESMI UNUGHA CILACAP
              </div>
              <div style={{ fontSize: 16, fontWeight: 900, fontFamily: 'monospace', color: '#0f172a', margin: '4px 0' }}>
                {previewRecord.asset_code}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                {previewRecord.asset_name}
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                Lokasi: {previewRecord.location}
              </div>
              <div style={{ fontSize: 12, color: '#475569' }}>
                Unit: {previewRecord.unit_owner} ({previewRecord.acquisition_year})
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, marginTop: 6, color: '#0f172a' }}>
                Kondisi: {previewRecord.condition}
              </div>
            </div>
          </div>

          <p className="no-print" style={{ fontSize: 12, color: '#64748b', marginTop: 10 }}>
            Klik <strong>Pilih QR</strong> pada tabel di bawah untuk mengganti label cetak, atau jalankan <code>python scripts/export_simaset_excel.py</code> untuk ekspor terpusat ke <code>E:\Server\exports\simaset</code>.
          </p>
        </section>
      </div>

      <section className="no-print" style={{ marginTop: 24, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 14, alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            Daftar Aset Terdaftar ({filteredAssets.length})
          </h2>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari kode, nama aset, kategori, atau lokasi..."
            style={{ minWidth: 260, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                <th style={{ padding: '10px 8px' }}>Kode Aset</th>
                <th style={{ padding: '10px 8px' }}>Nama Aset</th>
                <th style={{ padding: '10px 8px' }}>Kategori</th>
                <th style={{ padding: '10px 8px' }}>Lokasi</th>
                <th style={{ padding: '10px 8px' }}>Kondisi</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Nilai</th>
                <th style={{ padding: '10px 8px', textAlign: 'center' }}>Aksi QR</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>
                    Belum ada data aset yang dimuat. Tambahkan aset lewat form di atas.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((item) => (
                  <tr key={item.id || item.asset_code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 8px', fontFamily: 'monospace', fontWeight: 700 }}>{item.asset_code}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 600 }}>{item.asset_name}</td>
                    <td style={{ padding: '10px 8px' }}>{item.category}</td>
                    <td style={{ padding: '10px 8px' }}>{item.location}</td>
                    <td style={{ padding: '10px 8px' }}>{item.condition}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatIdr(item.acquisition_value)}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedForQr(item)}
                        style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #0f766e', background: '#f0fdfa', color: '#0f766e', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Pilih QR
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
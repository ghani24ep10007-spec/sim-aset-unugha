export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function generateKodeAset(prefix = 'TIK', urut = 1) {
  const year = new Date().getFullYear();
  return `UGH-${prefix.toUpperCase()}-${year}-${String(urut).padStart(6, '0')}`;
}

export const SAMPLE_ASSETS = [
  {
    id: 'demo-1',
    kode_aset: 'UGH-MMD-2026-000001',
    nama_aset: 'Proyektor LCD Ruang Kuliah',
    merk_spesifikasi: 'Epson EB-X500 3600 Lumens',
    kondisi: 'Baik',
    status: 'Tersedia',
    nilai_perolehan: 7500000,
    kategori: 'MMD',
  },
  {
    id: 'demo-2',
    kode_aset: 'UGH-TIK-2026-000002',
    nama_aset: 'Switch Managed Lab SI',
    merk_spesifikasi: 'MikroTik CRS326-24G',
    kondisi: 'Baik',
    status: 'Digunakan',
    nilai_perolehan: 3400000,
    kategori: 'TIK',
  },
  {
    id: 'demo-3',
    kode_aset: 'UGH-MMD-2026-000003',
    nama_aset: 'Kamera Dokumentasi Kampus',
    merk_spesifikasi: 'Canon EOS M50 Mark II',
    kondisi: 'Baik',
    status: 'Tersedia',
    nilai_perolehan: 10200000,
    kategori: 'MMD',
  },
  {
    id: 'demo-4',
    kode_aset: 'UGH-LAB-2026-000004',
    nama_aset: 'Server Praktikum Jaringan',
    merk_spesifikasi: 'Dell PowerEdge T150 Xeon',
    kondisi: 'Rusak Ringan',
    status: 'Dalam Pemeliharaan',
    nilai_perolehan: 21500000,
    kategori: 'LAB',
  },
];
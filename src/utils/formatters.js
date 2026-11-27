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
  { id: 'demo-1', kode_aset: 'UGH-MMD-2026-000001', nama_aset: 'Proyektor LCD Ruang Kuliah', merk_spesifikasi: 'Epson EB-X500 3600 Lumens', kondisi: 'Baik', status: 'Tersedia', nilai_perolehan: 7500000, is_active: true },
  { id: 'demo-2', kode_aset: 'UGH-TIK-2026-000002', nama_aset: 'Switch Managed Lab SI', merk_spesifikasi: 'MikroTik CRS326-24G', kondisi: 'Baik', status: 'Digunakan', nilai_perolehan: 3400000, is_active: true },
  { id: 'demo-3', kode_aset: 'UGH-MMD-2026-000003', nama_aset: 'Kamera Dokumentasi Kampus', merk_spesifikasi: 'Canon EOS M50 Mark II', kondisi: 'Baik', status: 'Tersedia', nilai_perolehan: 10200000, is_active: true },
  { id: 'demo-4', kode_aset: 'UGH-LAB-2026-000004', nama_aset: 'Server Praktikum Jaringan', merk_spesifikasi: 'Dell PowerEdge T150 Xeon', kondisi: 'Rusak Ringan', status: 'Dalam Pemeliharaan', nilai_perolehan: 21500000, is_active: true },
];

export const SAMPLE_ORDERS = [
  { id: 'ord-1', order_code: 'WC-2026-1001', client_name: 'PT Nusantara Digital', client_email: 'client@syifanur.my.id', whatsapp: '081234567890', package_name: 'WebApp Custom Sistem Informasi', budget: 6500000, domain_requested: 'nusantaradigital.my.id', brief: 'Portal manajemen klien dan analitik real-time di Vercel + Supabase.', status: 'Pengembangan Backend & UI', payment_status: 'DP Terverifikasi', progress: 70 },
  { id: 'ord-2', order_code: 'WC-2026-1002', client_name: 'Klinik Sehat Cilacap', client_email: 'admin@kliniksehat.my.id', whatsapp: '081399887766', package_name: 'Company Profile + CMS', budget: 3200000, domain_requested: 'kliniksehat.my.id', brief: 'Profil layanan klinik dan antrean pasien online.', status: 'Selesai (BAST Terbit)', payment_status: 'Lunas', progress: 100 },
];
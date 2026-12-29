import SimAsetManager from '../../components/SimAsetManager';

export const metadata = {
  title: 'SIM Aset UNUGHA - Registrasi & Cetak Label QR',
  description: 'Form registrasi aset baru, generator kode unik, preview label QR, dan ekspor CSV/Excel.',
};

export default function AssetsPage() {
  return (
    <main style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <SimAsetManager />
    </main>
  );
}
export function generateAssetCode(prefix = 'MMD', existingAssets = []) {
  const year = new Date().getFullYear();
  const cleanPrefix = String(prefix || 'AST').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const pattern = `UGH-${cleanPrefix}-${year}-`;
  let maxSeq = 0;
  for (const a of existingAssets) {
    if (String(a.kode_aset || '').startsWith(pattern)) {
      const seq = parseInt(a.kode_aset.slice(pattern.length), 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${pattern}${String(maxSeq + 1).padStart(6, '0')}`;
}

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}
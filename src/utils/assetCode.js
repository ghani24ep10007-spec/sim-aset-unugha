export const WA_PHONE_INTL = (import.meta.env.VITE_WHATSAPP_NUMBER || '62895622668417').replace(/[^0-9]/g, '');
export const WA_PHONE_DISPLAY = '0895-6226-68417';
export const USD_RATE = 15800;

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

export function formatMoney(amountIdr, currency = 'IDR') {
  const num = Number(amountIdr || 0);
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.round(num / USD_RATE));
  }
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

export function loadPersisted(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function openWhatsAppUrl(message) {
  window.open(`https://wa.me/${WA_PHONE_INTL}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
}

export function openWhatsAppQuotation({ klien, paket, total, dp, fitur, currency = 'IDR', lang = 'ID' }) {
  const lines = lang === 'EN'
    ? [
        '*OFFICIAL QUOTATION - GHANI JASA SECSION*',
        `Hello Ghani Team (${WA_PHONE_DISPLAY}), I am ${klien || 'a prospective client'}:`,
        `- Service Tier: ${paket}`,
        `- Scope: ${fitur}`,
        `- Total: ${formatMoney(total, currency)} (50% Deposit: ${formatMoney(dp, currency)})`,
        '- Portal: https://ghani-jasa-secsion.vercel.app/'
      ]
    : [
        '*PENAWARAN RESMI - GHANI JASA SECSION*',
        `Halo Mas Ghani (${WA_PHONE_DISPLAY}), saya ${klien || 'calon klien'} ingin pesan WebApp:`,
        `- Paket: ${paket}`,
        `- Fitur: ${fitur}`,
        `- Estimasi Total: ${formatMoney(total, currency)} (DP 50%: ${formatMoney(dp, currency)})`,
        '- Portal: https://ghani-jasa-secsion.vercel.app/'
      ];
  openWhatsAppUrl(lines.join('\n'));
}
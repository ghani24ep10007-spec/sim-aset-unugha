import crypto from 'node:crypto';
function getKeyBuffer() {
  const secret = process.env.VAULT_MASTER_KEY || 'GHANI-GLOBAL-ENTERPRISE-AES256-V8-2026';
  return crypto.createHash('sha256').update(secret).digest();
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).json({ ok: true, cipher: 'AES-256-GCM', service: 'Ghani Jasa Vault v8' });
  try {
    const { mode, plaintext, ciphertext, iv, tag } = req.body || {};
    const key = getKeyBuffer();
    if (mode === 'encrypt') {
      if (!plaintext) return res.status(400).json({ error: 'Plaintext wajib diisi' });
      const ivBuf = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, ivBuf);
      let enc = cipher.update(String(plaintext), 'utf8', 'hex');
      enc += cipher.final('hex');
      return res.status(200).json({ ok: true, algorithm: 'AES-256-GCM', ciphertext: enc, iv: ivBuf.toString('hex'), tag: cipher.getAuthTag().toString('hex') });
    }
    if (mode === 'decrypt') {
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'hex'));
      decipher.setAuthTag(Buffer.from(tag, 'hex'));
      let dec = decipher.update(ciphertext, 'hex', 'utf8');
      dec += decipher.final('utf8');
      return res.status(200).json({ ok: true, plaintext: dec });
    }
    return res.status(400).json({ error: 'Mode harus encrypt atau decrypt' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}
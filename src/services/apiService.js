export async function checkBackendHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, runtime: 'Local Vite Dev' };
    return await res.json();
  } catch {
    return { ok: false, runtime: 'Offline / Preview' };
  }
}

export async function encryptVaultSecret(plaintext) {
  const res = await fetch('/api/vault', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'encrypt', plaintext })
  });
  return await res.json();
}

export async function decryptVaultSecret(payload) {
  const res = await fetch('/api/vault', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'decrypt', ...payload })
  });
  return await res.json();
}
(function () {
  const cfg = window.__GHANI_SUPABASE_CONFIG__ || {};
  const SUPA_URL = (cfg.supabaseUrl || '').replace(/\/+$/, '');
  const SUPA_ANON = cfg.supabaseAnonKey || '';
  const WEBHOOK_URL = cfg.webhookEndpoint || 'https://ghani-super-suite.vercel.app/api/supabase-webhook';

  const KEYS = {
    POS_DATA: 'kasir_umkm_transactions',
    POS_OUTBOX: 'kasir_umkm_sync_outbox',
    ASSET_DATA: 'sim_aset_unugha_assets',
    ASSET_OUTBOX: 'sim_aset_unugha_sync_outbox'
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  async function supaRequest(table, method, body, query) {
    if (!SUPA_URL || !SUPA_ANON) return { ok: false, reason: 'NO_SUPABASE_ENV' };
    const endpoint = `${SUPA_URL}/rest/v1/${table}${query || ''}`;
    const headers = {
      apikey: SUPA_ANON,
      Authorization: `Bearer ${SUPA_ANON}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation'
    };
    const r = await fetch(endpoint, {
      method: method || 'GET',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) return { ok: false, status: r.status };
    const data = await r.json().catch(() => []);
    return { ok: true, data };
  }

  async function notifyOwner(sourceApp, eventType, title, summary, amountIdr) {
    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_app: sourceApp,
          event_type: eventType,
          title,
          summary,
          amount_idr: amountIdr || 0
        })
      });
    } catch {}
  }

  async function pushPosTransaction(tx) {
    const row = {
      invoice_no: tx.invoice_no || 'POS-' + Date.now(),
      customer_name: tx.customer_name || 'Pelanggan Umum',
      total_amount: Number(tx.total_amount || 0),
      payment_method: tx.payment_method || 'QRIS',
      cashier_name: tx.cashier_name || 'Kasir UMKM'
    };

    const localList = readJson(KEYS.POS_DATA, []);
    localList.unshift({ ...row, synced: false, updated_at: new Date().toISOString() });
    writeJson(KEYS.POS_DATA, localList.slice(0, 200));

    const outbox = readJson(KEYS.POS_OUTBOX, []);
    outbox.push(row);
    writeJson(KEYS.POS_OUTBOX, outbox);

    return await flushAllOutboxes();
  }

  async function pushAssetRecord(asset) {
    const row = {
      asset_code: asset.asset_code || 'UGH-GEN-2026-' + Math.floor(100000 + Math.random() * 900000),
      asset_name: asset.asset_name || 'Perangkat Operasional',
      category: asset.category || 'INVENTARIS',
      location: asset.location || 'Kampus UNUGHA',
      status: asset.status || 'AKTIF'
    };

    const localAssets = readJson(KEYS.ASSET_DATA, []);
    const idx = localAssets.findIndex(x => x.asset_code === row.asset_code);
    if (idx >= 0) localAssets[idx] = { ...localAssets[idx], ...row, synced: false };
    else localAssets.unshift({ ...row, synced: false });
    writeJson(KEYS.ASSET_DATA, localAssets.slice(0, 300));

    const outbox = readJson(KEYS.ASSET_OUTBOX, []);
    outbox.push(row);
    writeJson(KEYS.ASSET_OUTBOX, outbox);

    return await flushAllOutboxes();
  }

  async function flushAllOutboxes() {
    let pushedPos = 0;
    let pushedAssets = 0;

    const posQueue = readJson(KEYS.POS_OUTBOX, []);
    if (posQueue.length > 0) {
      const res = await supaRequest('pos_transactions', 'POST', posQueue);
      if (res.ok) {
        pushedPos = posQueue.length;
        writeJson(KEYS.POS_OUTBOX, []);
        const last = posQueue[posQueue.length - 1];
        await notifyOwner(
          'kasir-umkm',
          'SYNC_PUSH',
          `Transaksi Kasir #${last.invoice_no}`,
          `Pelanggan: ${last.customer_name} (${last.payment_method})`,
          last.total_amount
        );
      }
    }

    const assetQueue = readJson(KEYS.ASSET_OUTBOX, []);
    if (assetQueue.length > 0) {
      const resA = await supaRequest('assets', 'POST', assetQueue, '?on_conflict=asset_code');
      if (resA.ok) {
        pushedAssets = assetQueue.length;
        writeJson(KEYS.ASSET_OUTBOX, []);
        const lastA = assetQueue[assetQueue.length - 1];
        await notifyOwner(
          'sim-aset-unugha',
          'SYNC_PUSH',
          `SIM-ASET ${lastA.asset_code}`,
          `${lastA.asset_name} | Lokasi: ${lastA.location} | Status: ${lastA.status}`,
          0
        );
      }
    }

    // Cerminkan ke cache router lokal bila berjalan di localhost
    try {
      await fetch('/__sync/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pos_transactions: readJson(KEYS.POS_DATA, []),
          assets: readJson(KEYS.ASSET_DATA, [])
        })
      });
    } catch {}

    return { ok: true, pushedPos, pushedAssets, cloudConnected: Boolean(SUPA_URL && SUPA_ANON) };
  }

  async function pullFromCloud() {
    let pulledPos = 0;
    let pulledAssets = 0;

    const rPos = await supaRequest('pos_transactions', 'GET', null, '?select=*&order=created_at.desc&limit=50');
    if (rPos.ok && Array.isArray(rPos.data)) {
      const mergedPos = rPos.data.map(x => ({ ...x, synced: true }));
      writeJson(KEYS.POS_DATA, mergedPos);
      pulledPos = mergedPos.length;
    }

    const rAsset = await supaRequest('assets', 'GET', null, '?select=*&order=updated_at.desc&limit=100');
    if (rAsset.ok && Array.isArray(rAsset.data)) {
      const mergedAssets = rAsset.data.map(x => ({ ...x, synced: true }));
      writeJson(KEYS.ASSET_DATA, mergedAssets);
      pulledAssets = mergedAssets.length;
    }

    return { ok: true, pulledPos, pulledAssets, cloudConnected: Boolean(SUPA_URL && SUPA_ANON) };
  }

  async function syncBidirectional() {
    const pushRes = await flushAllOutboxes();
    const pullRes = await pullFromCloud();
    return {
      ok: true,
      cloudConnected: Boolean(SUPA_URL && SUPA_ANON),
      supabaseUrl: SUPA_URL || 'NOT_CONFIGURED_YET',
      pushedPos: pushRes.pushedPos,
      pushedAssets: pushRes.pushedAssets,
      pulledPos: pullRes.pulledPos,
      pulledAssets: pullRes.pulledAssets,
      pendingPos: readJson(KEYS.POS_OUTBOX, []).length,
      pendingAssets: readJson(KEYS.ASSET_OUTBOX, []).length
    };
  }

  window.addEventListener('online', () => { syncBidirectional(); });
  window.GhaniBiSync = {
    pushPosTransaction,
    pushAssetRecord,
    flushAllOutboxes,
    pullFromCloud,
    syncBidirectional
  };
})();
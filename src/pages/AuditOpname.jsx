import React, { useState } from 'react';
import { ShieldCheck, CheckSquare } from 'lucide-react';

export default function AuditOpname({ assets, logs, onRecordOpname }) {
  const [checks, setChecks] = useState({});

  const markCheck = (asset, result) => {
    setChecks((prev) => ({ ...prev, [asset.id]: result }));
    onRecordOpname(asset, result);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-3">
          <CheckSquare className="w-4 h-4 text-emerald-800" />
          <h2 className="text-base font-semibold text-slate-900">Stock Opname Cepat (Dokumen Desain Sistem Bab 5.6)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2 pr-3">Kode Aset</th>
                <th className="py-2 pr-3">Nama Aset</th>
                <th className="py-2 pr-3">Status Sistem</th>
                <th className="py-2">Verifikasi Fisik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.filter((a) => a.status !== 'Dihapus').map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-3 font-mono text-xs text-emerald-900">{a.kode_aset}</td>
                  <td className="py-2.5 pr-3 font-medium">{a.nama_aset}</td>
                  <td className="py-2.5 pr-3 text-xs">{a.status} ({a.kondisi})</td>
                  <td className="py-2.5 flex items-center gap-2">
                    <button onClick={() => markCheck(a, 'Cocok')} className="text-xs px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer">Cocok</button>
                    <button onClick={() => markCheck(a, 'Temuan / Tidak Cocok')} className="text-xs px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer">Temuan</button>
                    {checks[a.id] && <span className="text-xs font-semibold text-slate-700">✓ {checks[a.id]}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-800" />
          <h2 className="text-base font-semibold text-slate-900">Audit Trail Append-Only (Dokumen Desain Sistem Bab 13)</h2>
        </div>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">Setiap transaksi aset, peminjaman, penghapusan, dan opname tercatat di sini.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-xs">
            {logs.map((log, i) => (
              <li key={log.log_id || i} className="py-2.5 flex flex-wrap justify-between gap-2">
                <span><strong className="text-emerald-800">[{log.action}]</strong> {log.detail}</span>
                <span className="text-slate-400">{log.event_at ? new Date(log.event_at).toLocaleString('id-ID') : 'Baru saja'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
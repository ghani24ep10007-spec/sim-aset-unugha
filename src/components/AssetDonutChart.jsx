import React from 'react';

export default function AssetDonutChart({ assets, dark }) {
  const counts = [
    { label: 'Tersedia', val: assets.filter((a) => a.status === 'Tersedia').length, color: '#10b981' },
    { label: 'Dipinjam', val: assets.filter((a) => a.status === 'Dipinjam').length, color: '#f59e0b' },
    { label: 'Pemeliharaan', val: assets.filter((a) => a.status === 'Dalam Pemeliharaan').length, color: '#f43f5e' },
    { label: 'Nonaktif', val: assets.filter((a) => a.status === 'Nonaktif').length, color: '#64748b' }
  ];
  const total = Math.max(1, counts.reduce((s, c) => s + c.val, 0));
  const r = 40;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  return (
    <div className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between gap-4 ${dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
      <h3 className="font-bold text-sm">Distribusi Siklus Hidup Aset</h3>
      <div className="flex items-center gap-5">
        <div className="relative w-28 h-28 shrink-0">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={r} stroke={dark ? '#1e293b' : '#f1f5f9'} strokeWidth="12" fill="none" />
            {counts.map((seg) => {
              const frac = seg.val / total;
              const dash = frac * circ;
              const offset = -acc * circ;
              acc += frac;
              if (seg.val === 0) return null;
              return (
                <circle key={seg.label} cx="50" cy="50" r={r} stroke={seg.color} strokeWidth="12" fill="none" strokeDasharray={`${dash} ${circ}`} strokeDashoffset={offset} />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold tabular-nums">{assets.length}</span>
            <span className="text-[10px] text-slate-400">Unit</span>
          </div>
        </div>
        <div className="flex-1 space-y-2 text-xs">
          {counts.map((c) => (
            <div key={c.label} className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                <span className={dark ? 'text-slate-300' : 'text-slate-600'}>{c.label}</span>
              </span>
              <span className="font-bold tabular-nums">{c.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
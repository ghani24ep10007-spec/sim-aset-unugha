import React from 'react';
export default function QrBadgeSvg({ code = 'UGH-MMD-2026-000001' }) {
  const cells = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) { hash ^= code.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  const size = 11;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (inCorner || (((hash >>> ((r * size + c) % 29)) & 1) === 1)) {
        cells.push(<rect key={`${r}-${c}`} x={c * 8 + 6} y={r * 8 + 6} width="7" height="7" rx="1.2" fill="#064e3b" />);
      }
    }
  }
  return (
    <div className="inline-flex items-center gap-3 p-3 rounded-2xl border border-emerald-200 bg-white text-slate-900">
      <svg width="92" height="92" viewBox="0 0 100 100" className="rounded-lg border border-slate-100 bg-white">{cells}</svg>
      <div className="text-xs">
        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">UNUGHA CILACAP QR ASSET</div>
        <div className="font-mono font-extrabold text-slate-900 text-sm mt-0.5">{code}</div>
        <div className="text-[11px] text-slate-500 mt-1">Verify: app.syifanur.my.id</div>
      </div>
    </div>
  );
}
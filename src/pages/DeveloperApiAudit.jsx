import React, { useState } from 'react';
import { Terminal, Download, ShieldCheck } from 'lucide-react';
import { probeEndpoint } from '../services/apiService';
import { exportToCsv } from '../utils/csvExport';

const ENDPOINTS = ['/api/health', '/api/ai-support', '/api/orders', '/api/vault', '/api/assets'];

export default function DeveloperApiAudit({ audits, dark }) {
  const [selected, setSelected] = useState(ENDPOINTS[0]);
  const [result, setResult] = useState(null);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';

  const runProbe = async (p) => { setSelected(p); setResult(await probeEndpoint(p)); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className={`rounded-2xl border p-5 space-y-4 ${boxCls}`}>
        <h3 className="font-bold text-sm flex items-center gap-2"><Terminal className="w-4 h-4 text-indigo-500" />Interactive OpenAPI Explorer</h3>
        <div className="space-y-2 text-xs">
          {ENDPOINTS.map((ep) => (
            <div key={ep} className={`p-3 rounded-xl border flex justify-between items-center ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="font-mono font-bold"><span className="text-emerald-500 mr-2">GET</span>{ep}</span>
              <button type="button" onClick={() => runProbe(ep)} className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">Try It</button>
            </div>
          ))}
        </div>
        {result && (
          <div className="p-3.5 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono overflow-x-auto">
            <div className="text-sky-300 font-bold mb-1">HTTP {result.status} | {selected} | {result.ms} ms</div>
            <pre className="whitespace-pre-wrap">{JSON.stringify(result.data, null, 2)}</pre>
          </div>
        )}
      </div>
      <div className={`rounded-2xl border p-5 space-y-3 ${boxCls}`}>
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500" />Audit Trail ({audits.length})</h3>
          <button type="button" onClick={() => exportToCsv('audit-v8.csv', audits)} className="px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-400 text-xs font-bold flex items-center gap-1 cursor-pointer"><Download className="w-3.5 h-3.5" />CSV</button>
        </div>
        <div className="space-y-2 max-h-[380px] overflow-y-auto text-xs">
          {audits.map((l) => (
            <div key={l.id} className={`p-3 rounded-xl border flex justify-between gap-2 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div><span className="font-bold text-indigo-400">{l.aksi}</span> <span className="font-mono">{l.entitas_id}</span><div className="text-slate-400 mt-0.5">{l.aktor} - {l.ringkasan}</div></div>
              <span className="text-slate-400 font-mono whitespace-nowrap">{l.waktu}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
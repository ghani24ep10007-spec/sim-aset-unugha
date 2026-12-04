import React, { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
const STAGES = ['Backlog', 'In Progress', 'Staging QA', 'Production'];

export default function KanbanBoard({ orders, tasks, activeRole, dark, onAddTask, onMoveTask }) {
  const [form, setForm] = useState({ order_code: orders[0]?.order_code || 'WC-2026-1001', judul: '', prioritas: 'High', story_points: 5 });
  const canMove = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  return (
    <div className="space-y-5">
      {canMove && (
        <form onSubmit={(e) => { e.preventDefault(); if (!form.judul.trim()) return; onAddTask({ id: String(Date.now()), ...form, stage: 'Backlog', story_points: Number(form.story_points || 3) }); setForm({ ...form, judul: '' }); }} className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-6 gap-3 ${boxCls}`}>
          <select value={form.order_code} onChange={(e) => setForm({ ...form, order_code: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}>{orders.map((o) => <option key={o.id} value={o.order_code}>{o.order_code}</option>)}</select>
          <input required placeholder="Tugas sprint baru..." value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={`md:col-span-2 rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <select value={form.prioritas} onChange={(e) => setForm({ ...form, prioritas: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select>
          <input type="number" min="1" max="13" value={form.story_points} onChange={(e) => setForm({ ...form, story_points: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <button type="submit" className="rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2"><Plus className="w-4 h-4" />Add Task</button>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage, sIdx) => (
          <div key={stage} className={`rounded-2xl border p-4 space-y-3 min-h-[340px] ${boxCls}`}>
            <div className="flex justify-between border-b border-slate-500/20 pb-2 text-xs font-extrabold uppercase"><span>{stage}</span><span className="text-indigo-400">{tasks.filter((t) => t.stage === stage).length}</span></div>
            {tasks.filter((t) => t.stage === stage).map((t) => (
              <div key={t.id} className={`card-lift p-3 rounded-xl border text-xs space-y-2 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between"><span className="font-mono font-bold text-indigo-400">{t.order_code}</span><span className="font-bold text-emerald-500">{t.prioritas} | {t.story_points}pt</span></div>
                <div className="font-semibold">{t.judul}</div>
                {canMove && sIdx < STAGES.length - 1 && (
                  <button type="button" onClick={() => onMoveTask(t.id, STAGES[sIdx + 1])} className="w-full py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600 text-indigo-400 hover:text-white font-bold flex items-center justify-center gap-1 cursor-pointer transition">
                    Move to {STAGES[sIdx + 1]} <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
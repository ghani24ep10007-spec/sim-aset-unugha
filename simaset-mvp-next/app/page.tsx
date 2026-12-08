"use client";

import React, { useEffect, useState } from "react";
import { supabase, akademikDb } from "@/lib/supabase";
import { ShieldCheck, Box, ClipboardCheck, GitCommit, RefreshCw, LogIn, LogOut, Search } from "lucide-react";

type AssetRow = {
  id: string;
  asset_code: string;
  legacy_code: string | null;
  asset_name: string;
  condition: string;
  lifecycle_status: string;
  acquisition_value: number;
};

type DecisionRow = {
  decision_id: string;
  topic: string;
  suggested_owner: string;
  status: string;
};

type StagingRow = {
  id: number;
  batch_code: string;
  legacy_code: string | null;
  validation_status: string;
  error_reason: string | null;
};

export default function SimAsetMvpPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"dashboard" | "register" | "staging" | "decisions" | "audit">("dashboard");
  const [search, setSearch] = useState("");
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [decisions, setDecisions] = useState<DecisionRow[]>([]);
  const [staging, setStaging] = useState<StagingRow[]>([]);
  const [auditCount, setAuditCount] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState("Memuat data dari schema akademik...");

  const loadAll = async () => {
    setStatusMsg("Sinkronisasi Supabase...");
    const { data: u } = await supabase.auth.getUser();
    setUserEmail(u.user?.email ?? null);

    const db = akademikDb();
    const [aRes, dRes, sRes, lRes] = await Promise.all([
      db.from("simaset_assets").select("id,asset_code,legacy_code,asset_name,condition,lifecycle_status,acquisition_value").eq("is_deleted", false).limit(100),
      db.from("simaset_decisions").select("decision_id,topic,suggested_owner,status").order("decision_id"),
      db.from("simaset_migration_staging").select("id,batch_code,legacy_code,validation_status,error_reason").order("id", { ascending: false }).limit(50),
      db.from("simaset_audit_logs").select("id", { count: "exact", head: true })
    ]);

    if (aRes.data) setAssets(aRes.data as AssetRow[]);
    if (dRes.data) setDecisions(dRes.data as DecisionRow[]);
    if (sRes.data) setStaging(sRes.data as StagingRow[]);
    setAuditCount(lRes.count ?? 0);

    if (aRes.error && dRes.error) {
      setStatusMsg("Mode Terkunci RLS (Login diperlukan atau expose schema akademik di Supabase API Settings)");
    } else {
      setStatusMsg("Terhubung ke Supabase schema akademik (13 tabel aktif)");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Login gagal: " + error.message);
    } else {
      setPassword("");
      loadAll();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAssets([]);
    loadAll();
  };

  const filteredAssets = assets.filter(
    (a) =>
      a.asset_code.toLowerCase().includes(search.toLowerCase()) ||
      a.asset_name.toLowerCase().includes(search.toLowerCase()) ||
      (a.legacy_code || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/90 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h1 className="text-lg font-bold text-white">SIM ASET UNUGHA CILACAP</h1>
            <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300">MVP • PLAN-001</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{statusMsg}</p>
        </div>

        {userEmail ? (
          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-emerald-300">SSO: {userEmail}</span>
            <button onClick={loadAll} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-200">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="flex flex-wrap items-center gap-2 text-xs">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email UNUGHA / SSO" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5" required />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5" required />
            <button type="submit" className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg font-medium">
              <LogIn className="w-3.5 h-3.5" /> Login SSO
            </button>
          </form>
        )}
      </header>

      <nav className="border-b border-slate-800 bg-slate-900/50 px-6 py-2 flex flex-wrap gap-2 text-xs">
        {[
          { id: "dashboard", label: "Dashboard KPI (FR-19)" },
          { id: "register", label: "Register & Cari Aset (FR-06/18)" },
          { id: "staging", label: "Staging Migrasi CSV (FR-24)" },
          { id: "decisions", label: "Decision Log DEC-01..13 (G1)" },
          { id: "audit", label: "Audit Trail & RLS (FR-23)" }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-3 py-1.5 rounded-lg transition ${activeTab === t.id ? "bg-emerald-600 text-white font-semibold" : "bg-slate-800/70 text-slate-300 hover:bg-slate-800"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="max-w-7xl w-full mx-auto p-6 flex-1">
        {activeTab === "dashboard" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between text-slate-400 text-xs"><span>Total Aset Terdaftar</span><Box className="w-4 h-4 text-emerald-400" /></div>
              <div className="text-3xl font-bold mt-2">{assets.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Tersaring sesuai RBAC unit (FR-02)</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between text-slate-400 text-xs"><span>Baris Staging Migrasi</span><GitCommit className="w-4 h-4 text-sky-400" /></div>
              <div className="text-3xl font-bold mt-2">{staging.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Antrean rekonsiliasi CSV (FR-24)</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between text-slate-400 text-xs"><span>Keputusan G1 (DEC)</span><ClipboardCheck className="w-4 h-4 text-amber-400" /></div>
              <div className="text-3xl font-bold mt-2">{decisions.length} / 13</div>
              <div className="text-[11px] text-slate-500 mt-1">Wajib sah sebelum freeze baseline</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between text-slate-400 text-xs"><span>Audit Log Immutable</span><ShieldCheck className="w-4 h-4 text-emerald-400" /></div>
              <div className="text-3xl font-bold mt-2">{auditCount}</div>
              <div className="text-[11px] text-slate-500 mt-1">Zona waktu Asia/Jakarta (FR-23)</div>
            </div>
          </div>
        )}

        {activeTab === "register" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 max-w-md">
              <Search className="w-4 h-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode aset, kode lama, atau nama..." className="bg-transparent text-sm w-full outline-none" />
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="p-3">Kode Aset</th>
                    <th className="p-3">Legacy Code</th>
                    <th className="p-3">Nama Aset</th>
                    <th className="p-3">Kondisi</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredAssets.length === 0 ? (
                    <tr><td colSpan={5} className="p-6 text-center text-slate-500">Belum ada data aset pada lingkup akun Anda (login SSO dengan role berwenang).</td></tr>
                  ) : filteredAssets.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-900/50">
                      <td className="p-3 font-mono text-emerald-400">{a.asset_code}</td>
                      <td className="p-3 font-mono text-slate-400">{a.legacy_code || "-"}</td>
                      <td className="p-3 font-medium text-white">{a.asset_name}</td>
                      <td className="p-3">{a.condition}</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800">{a.lifecycle_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "staging" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Batch</th>
                  <th className="p-3">Legacy Code</th>
                  <th className="p-3">Status Validasi</th>
                  <th className="p-3">Catatan Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {staging.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-500">Belum ada batch migrasi. Jalankan E:\Server\Scripts\Migrate-SimAset-CSV.ps1 untuk mengunggah CSV lama.</td></tr>
                ) : staging.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3">{s.id}</td>
                    <td className="p-3 font-mono">{s.batch_code}</td>
                    <td className="p-3 font-mono text-sky-400">{s.legacy_code || "-"}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800">{s.validation_status}</span></td>
                    <td className="p-3 text-amber-300">{s.error_reason || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "decisions" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Topik Keputusan (SIMASET-UNUGHA-PLAN-001)</th>
                  <th className="p-3">Owner Disarankan</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {decisions.map((d) => (
                  <tr key={d.decision_id}>
                    <td className="p-3 font-mono text-amber-400">{d.decision_id}</td>
                    <td className="p-3">{d.topic}</td>
                    <td className="p-3 text-slate-400">{d.suggested_owner}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800">{d.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-xs space-y-2 text-slate-300">
            <h2 className="text-sm font-bold text-emerald-400">Kontrol Keamanan Aktif (Gate G3 &amp; G7)</h2>
            <p>&bull; Seluruh 13 tabel <code>akademik.simaset_*</code> mengaktifkan PostgreSQL Row Level Security (RLS).</p>
            <p>&bull; Trigger <code>trg_simaset_audit_immutable</code> menolak segala operasi UPDATE/DELETE pada log audit (FR-23).</p>
            <p>&bull; Constraint <code>chk_simaset_sod_approval</code> mencegah pengusul menyetujui transaksinya sendiri (Segregation of Duties).</p>
            <p>&bull; Penyusutan finansial (FR-16) terkunci <code>depreciation_enabled = false</code> hingga DEC-06 disetujui Finance.</p>
          </div>
        )}
      </main>
    </div>
  );
}
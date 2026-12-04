import React, { useEffect, useRef } from 'react';
import { Box, Sparkles } from 'lucide-react';

export default function Scene3DHologram({ onNavigate }) {
  const cvRef = useRef(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let raf = 0;
    let ax = 0.45, ay = 0.65, drag = false, lx = 0, ly = 0;

    // 3D Isometric Cloud-Server Constellation (20 vertices, pure projection math)
    const nodes = [];
    for (let i = 0; i < 16; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      nodes.push([
        1.45 * Math.sin(phi) * Math.cos(theta),
        1.45 * Math.cos(phi),
        1.45 * Math.sin(phi) * Math.sin(theta)
      ]);
    }
    const inner = [[-0.65,-0.65,-0.65],[0.65,-0.65,-0.65],[0.65,0.65,-0.65],[-0.65,0.65,-0.65],[-0.65,-0.65,0.65],[0.65,-0.65,0.65],[0.65,0.65,0.65],[-0.65,0.65,0.65]];
    const cubeEdges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

    const onDown = (e) => { drag = true; lx = e.clientX; ly = e.clientY; };
    const onMove = (e) => { if (!drag) return; ay += (e.clientX - lx) * 0.012; ax += (e.clientY - ly) * 0.012; lx = e.clientX; ly = e.clientY; };
    const onUp = () => { drag = false; };
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const project = (v, w, h) => {
      const sx = Math.sin(ax), cx = Math.cos(ax), sy = Math.sin(ay), cy = Math.cos(ay);
      const x1 = v[0] * cy - v[2] * sy;
      const z1 = v[0] * sy + v[2] * cy;
      const y2 = v[1] * cx - z1 * sx;
      const z2 = v[1] * sx + z1 * cx;
      const sc = 175 / (4.4 - z2);
      return [w / 2 + x1 * sc, h / 2 + y2 * sc, z2];
    };

    const draw = () => {
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      if (!drag) { ay += 0.008; ax += 0.004; }

      const pOuter = nodes.map((n) => project(n, w, h));
      for (let i = 0; i < pOuter.length; i++) {
        for (let j = i + 1; j < pOuter.length; j++) {
          const d = Math.hypot(pOuter[i][0] - pOuter[j][0], pOuter[i][1] - pOuter[j][1]);
          if (d < 88) {
            ctx.strokeStyle = 'rgba(34,211,238,0.28)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(pOuter[i][0], pOuter[i][1]); ctx.lineTo(pOuter[j][0], pOuter[j][1]); ctx.stroke();
          }
        }
      }
      const pCube = inner.map((n) => project(n, w, h));
      cubeEdges.forEach(([a, b]) => {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(pCube[a][0], pCube[a][1]); ctx.lineTo(pCube[b][0], pCube[b][1]); ctx.stroke();
      });
      pOuter.forEach((p) => {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, Math.PI * 2); ctx.fill();
      });
      pCube.forEach((p) => {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="card-lift rounded-3xl bg-gradient-to-r from-[#060b16] via-[#101830] to-[#062b24] border border-cyan-500/30 p-5 text-white grid grid-cols-1 md:grid-cols-3 gap-4 items-center shadow-xl">
      <div className="md:col-span-2 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[10px] font-bold">
          <Box className="w-3.5 h-3.5" />INTERACTIVE 3D CLOUD-SERVERLESS ENGINE (DRAG TO ROTATE)
        </span>
        <h3 className="text-lg sm:text-xl font-extrabold">Visualisasi 3D Ekosistem Hybrid Cloud &amp; Semester-5 Suite</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Putar bola hologram 3D di samping dengan mouse atau jari. Seluruh 8 WebApp .my.id kini dilengkapi efek 3D Tilt Specular, objek 3D interaktif 60fps tanpa Docker, dan 3D Ecosystem Dock di bagian bawah layar.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => onNavigate('pmo')} className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer">PMO Gantt 3D</button>
          <button type="button" onClick={() => onNavigate('techno')} className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer">BMC &amp; ROI</button>
          <button type="button" onClick={() => onNavigate('datascience')} className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold cursor-pointer">Data Science</button>
          <button type="button" onClick={() => onNavigate('cybersec')} className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold cursor-pointer">Cyber Security</button>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center">
        <canvas ref={cvRef} width={260} height={195} className="cursor-grab active:cursor-grabbing rounded-2xl bg-slate-950/60 border border-white/10" />
        <span className="text-[10px] text-cyan-300 mt-1.5 flex items-center gap-1 font-mono"><Sparkles className="w-3 h-3" />Drag 360 Deg | 0% Docker</span>
      </div>
    </div>
  );
}
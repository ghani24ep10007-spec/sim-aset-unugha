import React, { useRef, useState } from 'react';
import { PenTool, Trash2, Check } from 'lucide-react';

export default function SignaturePad({ onSigned, signedData }) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e) => {
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    setDrawing(true);
  };
  const moveDraw = (e) => {
    if (!drawing) return;
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };
  const endDraw = () => setDrawing(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span className="font-bold flex items-center gap-1.5"><PenTool className="w-3.5 h-3.5 text-indigo-600" />E-Signature Digital Klien</span>
        <div className="no-print flex gap-1.5">
          <button type="button" onClick={() => { const c = canvasRef.current; c.getContext('2d').clearRect(0, 0, c.width, c.height); onSigned(''); }} className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"><Trash2 className="w-3 h-3" />Hapus</button>
          <button type="button" onClick={() => onSigned(canvasRef.current.toDataURL('image/png'))} className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"><Check className="w-3 h-3" />Sahkan</button>
        </div>
      </div>
      {signedData ? (
        <div className="p-2 rounded-xl border border-emerald-300 bg-emerald-50/50 text-center">
          <img src={signedData} alt="Digital Signature" className="h-24 mx-auto" />
          <div className="text-[10px] font-mono text-emerald-700 font-bold">DIGITALLY SIGNED &amp; VERIFIED</div>
        </div>
      ) : (
        <canvas ref={canvasRef} width={480} height={110} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} className="w-full h-28 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 cursor-crosshair touch-none" />
      )}
    </div>
  );
}
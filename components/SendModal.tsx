"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { DESTINOS, ICONO, mxn, usd } from "@/lib/format";
import { NOTA_TC, TIPO_CAMBIO } from "@/lib/fuentes";
import type { Destino } from "@/lib/types";

export function SendModal({ hogarId, disponible, onClose, onSent }: {
  hogarId: string; disponible: number; onClose: () => void; onSent: () => void;
}) {
  const sb = supabaseBrowser();
  const toast = useToast();
  const max = Math.max(50, Math.round(disponible * 1.3));
  const [monto, setMonto] = useState(Math.round(disponible * 0.5));
  const [tc, setTc] = useState(TIPO_CAMBIO);
  const [destino, setDestino] = useState<Destino>("Escuela");
  const [enviando, setEnviando] = useState(false);
  const [volando, setVolando] = useState(false);

  const pct = disponible > 0 ? monto / disponible : 2;
  const nivel = monto <= 0 ? "seguro" : pct <= 0.7 ? "seguro" : pct <= 1 ? "justo" : "corto";
  const estilos = {
    seguro: { bg: "from-verde to-profundo", txt: "🟢 Seguro" },
    justo: { bg: "from-amber-500 to-amber-700", txt: "🟡 Justo" },
    corto: { bg: "from-red-500 to-red-800", txt: "🔴 Te quedarías corto" },
  }[nivel];

  async function enviar() {
    setEnviando(true);
    const { error } = await sb.from("envios").insert({ hogar_id: hogarId, monto_usd: monto, tipo_cambio: tc, destino });
    if (error) {
      setEnviando(false);
      return toast("No se pudo enviar. Intenta de nuevo.", "error");
    }
    setVolando(true);
    setTimeout(() => { onSent(); onClose(); toast("¡Va pa'llá! ✈️"); }, 1700);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`entra w-full max-w-[430px] rounded-t-3xl bg-gradient-to-br ${estilos.bg} p-5 pb-8 text-white transition-colors duration-500`}>
        {volando ? (
          <div className="flex flex-col items-center gap-2 py-6">
            <svg viewBox="0 0 320 140" className="w-full">
              <path d="M 40 60 Q 160 -10 280 90" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="6 8" opacity=".7" />
              <circle cx="40" cy="60" r="7" fill="#f59e0b" /><text x="22" y="88" fill="#fff" fontSize="13">Houston</text>
              <circle cx="280" cy="90" r="7" fill="#f59e0b" /><text x="258" y="118" fill="#fff" fontSize="13">Puebla</text>
              <text className="avion" fontSize="28">✈️</text>
            </svg>
            <p className="font-display text-3xl font-extrabold">¡Va pa&apos;llá!</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-bold">¿Cuánto quieres enviar?</p>
              <button onClick={onClose} aria-label="Cerrar"><X /></button>
            </div>
            <p className="mt-3 text-center font-display text-6xl font-extrabold">${monto}</p>
            <p className="text-center text-sm font-semibold">{estilos.txt}</p>
            <input type="range" className="slider mt-4 w-full" min={0} max={max} step={5} value={monto} onChange={(e) => setMonto(Number(e.target.value))} />
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-white/15 p-3">Tu familia recibe<br /><b className="text-lg">{mxn(monto * tc)}</b></div>
              <div className="rounded-xl bg-white/15 p-3">Te quedan para emergencias<br /><b className="text-lg">{usd(Math.max(0, disponible - monto))}</b></div>
            </div>
            <div className="mt-4 flex gap-2">
              {DESTINOS.map((d) => (
                <button key={d} onClick={() => setDestino(d)} className={`tap flex-1 rounded-xl py-2 text-xs font-bold ${destino === d ? "bg-white text-profundo" : "bg-white/15"}`}>
                  {ICONO[d]}<br />{d}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <label className="flex items-center gap-1">Monto <input type="number" min={1} value={monto} onChange={(e) => setMonto(Math.max(0, Number(e.target.value)))} className="w-20 rounded-lg bg-white/90 px-2 py-1 text-profundo" /></label>
              <label className="flex items-center gap-1">Tipo de cambio <input type="number" step="0.01" value={tc} onChange={(e) => setTc(Number(e.target.value) || TIPO_CAMBIO)} className="w-20 rounded-lg bg-white/90 px-2 py-1 text-profundo" /></label>
            </div>
            <p className="mt-2 text-[10px] text-white/70">{NOTA_TC}</p>
            <button disabled={nivel === "corto" || monto <= 0 || enviando} onClick={enviar} className="tap mt-4 w-full rounded-2xl bg-white py-4 font-display text-xl font-extrabold text-profundo disabled:opacity-50">
              {nivel === "corto" ? "Te quedarías corto" : enviando ? "Enviando…" : "Enviar pa'llá ✈️"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

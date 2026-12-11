"use client";
import confetti from "canvas-confetti";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { CountUp } from "@/components/CountUp";
import { ICONO, hora, mxn } from "@/lib/format";
import { equivalencia, estimado } from "@/lib/equivalencias";
import type { Envio } from "@/lib/types";

export function FamiliaView({ envios, onChange }: { envios: Envio[]; onChange: () => void }) {
  const sb = supabaseBrowser();
  const toast = useToast();
  const mes = new Date().toISOString().slice(0, 7);
  const total = envios.filter((e) => e.estado === "recibido" && e.created_at.slice(0, 7) === mes).reduce((a, e) => a + Number(e.monto_mxn), 0);

  async function recibido(e: Envio) {
    const { error } = await sb.from("envios").update({ estado: "recibido" }).eq("id", e.id);
    if (error) return toast("No se pudo confirmar", "error");
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.7 }, colors: ["#16a34a", "#f59e0b", "#14532d"] });
    toast(`Recibido a las ${hora(new Date())} ✅`);
    onChange();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-gradient-to-br from-ambar to-amber-600 p-5 text-profundo shadow-xl">
        <p className="font-display text-2xl font-extrabold">Lo que viene pa&apos;cá</p>
        <p className="mt-1 text-sm">Recibido este mes</p>
        <p className="font-display text-4xl font-extrabold"><CountUp value={total} format={mxn} /></p>
      </div>
      {envios.length === 0 && <p className="rounded-2xl bg-white p-5 text-center text-sm">Aún no llega nada. Aquí aparecerá en vivo. 📬</p>}
      {envios.map((e) => {
        const est = estimado(Number(e.monto_mxn), e.destino);
        return (
          <div key={e.id} className="entra rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{ICONO[e.destino]}</span>
              <div className="flex-1">
                <p className="font-display text-2xl font-extrabold">{mxn(e.monto_mxn)}</p>
                <p className="text-xs text-profundo/60">Para {e.destino} · {hora(e.created_at)}</p>
              </div>
              {e.estado === "recibido" ? (
                <span className="rounded-full bg-verde/15 px-3 py-1 text-xs font-bold">Recibido ✅</span>
              ) : (
                <button onClick={() => recibido(e)} className="tap rounded-xl bg-verde px-3 py-2 text-sm font-bold text-white">Marcar recibido</button>
              )}
            </div>
            <p className="mt-2 text-xs text-profundo/70">{equivalencia(Number(e.monto_mxn))}</p>
            {est && <p className="text-[11px] text-profundo/50">{est}</p>}
          </div>
        );
      })}
    </div>
  );
}

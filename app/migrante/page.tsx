"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Plus } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useHogar } from "@/lib/useHogar";
import { useToast } from "@/components/Toast";
import { CountUp } from "@/components/CountUp";
import { LivePill } from "@/components/LivePill";
import { Footer } from "@/components/Footer";
import { SendModal } from "@/components/SendModal";
import { FamiliaView } from "@/components/FamiliaView";
import { ICONO, hace, hora, mxn, usd } from "@/lib/format";
import { TIPO_CAMBIO } from "@/lib/fuentes";

export default function Migrante() {
  const router = useRouter();
  const toast = useToast();
  const sb = supabaseBrowser();
  const { estado, hogar, cap, envios, vivo, eventos, refrescar } = useHogar({
    onEnvio: (e, t) => { if (t === "UPDATE" && e.estado === "recibido") toast(`Tu familia recibió ${mxn(e.monto_mxn)} 🎉 · ${hora(new Date())}`); },
  });
  const [tab, setTab] = useState<"yo" | "familia">("yo");
  const [modal, setModal] = useState(false);
  const [guia, setGuia] = useState(false);
  const [tipo, setTipo] = useState<"ingreso" | "gasto">("gasto");
  const [concepto, setConcepto] = useState("");
  const [monto, setMonto] = useState("");

  useEffect(() => {
    if (estado === "sin-sesion") router.replace("/");
    if (estado === "sin-hogar") router.replace("/inicio");
  }, [estado, router]);
  useEffect(() => {
    try { if (!localStorage.getItem("pa-guia")) setGuia(true); } catch {}
  }, []);

  if (estado === "cargando" || !hogar || !cap) return <p className="pt-24 text-center font-display text-xl">✈️ Cargando tu hogar…</p>;

  async function agregar(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(monto);
    if (!n || n <= 0) return toast("Escribe un monto válido", "error");
    const { error } = await sb.from("movimientos").insert({ hogar_id: hogar!.id, tipo, concepto: concepto || (tipo === "ingreso" ? "Ingreso" : "Gasto"), monto_usd: n });
    if (error) return toast("No se pudo guardar", "error");
    setConcepto(""); setMonto("");
    toast(tipo === "ingreso" ? "Ingreso agregado 💵" : "Gasto agregado 🧾");
    refrescar();
  }

  const neto = Number(cap.ingresos) - Number(cap.gastos);

  return (
    <main className="flex flex-1 flex-col gap-4 pt-5">
      <header className="flex items-center justify-between">
        <span className="font-display text-xl font-extrabold">✈️ Pa&apos;llá</span>
        <LivePill vivo={vivo} />
      </header>

      <div className="grid grid-cols-2 rounded-2xl bg-white p-1 text-sm font-bold shadow-sm">
        <button onClick={() => setTab("yo")} className={`tap rounded-xl py-2 ${tab === "yo" ? "bg-profundo text-white" : ""}`}>Yo</button>
        <button onClick={() => setTab("familia")} className={`tap rounded-xl py-2 ${tab === "familia" ? "bg-profundo text-white" : ""}`}>👀 Ver como mi familia</button>
      </div>

      {tab === "familia" ? (
        <FamiliaView envios={envios} onChange={refrescar} />
      ) : (
        <>
          <div className="entra rounded-3xl bg-gradient-to-br from-verde to-profundo p-5 text-white shadow-xl">
            <p className="text-sm text-white/80">Este mes puedes enviar</p>
            <p className="font-display text-6xl font-extrabold"><CountUp value={Number(cap.puedes_enviar)} format={(n) => `$${Math.round(n).toLocaleString("es-MX")}`} /></p>
            <p className="text-white/80">≈ {mxn(Number(cap.puedes_enviar) * TIPO_CAMBIO)}</p>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl bg-white/10 p-3 text-xs">
              <span>Ingresos</span><span className="text-right">{usd(cap.ingresos)}</span>
              <span>− Gastos</span><span className="text-right">{usd(cap.gastos)}</span>
              <span>− Colchón 10%</span><span className="text-right">{usd(Math.max(0, neto * 0.1))}</span>
              <span>− Ya enviado</span><span className="text-right">{usd(cap.enviado)}</span>
              <span className="font-bold">= Puedes enviar</span><span className="text-right font-bold">{usd(cap.puedes_enviar)}</span>
            </div>
            <div className="relative">
              <button onClick={() => { setModal(true); setGuia(false); try { localStorage.setItem("pa-guia", "1"); } catch {} }} className="tap mt-4 w-full rounded-2xl bg-ambar py-4 font-display text-xl font-extrabold text-profundo">
                Enviar pa&apos;llá ✈️
              </button>
              {guia && (
                <button onClick={() => { setGuia(false); try { localStorage.setItem("pa-guia", "1"); } catch {} }} className="entra absolute -bottom-14 left-0 right-0 z-10 rounded-xl bg-white p-3 text-sm font-semibold text-profundo shadow-lg">
                  👆 Desliza para ver cuánto puedes enviar sin quedarte corto
                </button>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-profundo/60">🔒 Solo tu hogar ve esta información</p>

          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-2 font-bold">Envíos del mes</p>
            {envios.length === 0 && <p className="text-sm text-profundo/60">Aún no envías nada este mes.</p>}
            <ul className="flex flex-col gap-2">
              {envios.map((e) => (
                <li key={e.id} className="entra flex items-center gap-3 rounded-xl bg-crema p-3">
                  <span className="text-2xl">{ICONO[e.destino]}</span>
                  <div className="flex-1 text-sm"><b>{usd(e.monto_usd)}</b> · {mxn(e.monto_mxn)}<br /><span className="text-xs text-profundo/60">{e.destino} · {hora(e.created_at)}</span></div>
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${e.estado === "recibido" ? "bg-verde/15" : "bg-ambar/25"}`}>{e.estado === "recibido" ? "Recibido ✅" : "En camino"}</span>
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={agregar} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-2 font-bold">Agregar movimiento</p>
            <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-crema p-1 text-sm font-bold">
              <button type="button" onClick={() => setTipo("ingreso")} className={`rounded-lg py-1 ${tipo === "ingreso" ? "bg-verde text-white" : ""}`}>Ingreso</button>
              <button type="button" onClick={() => setTipo("gasto")} className={`rounded-lg py-1 ${tipo === "gasto" ? "bg-profundo text-white" : ""}`}>Gasto</button>
            </div>
            <div className="flex gap-2">
              <input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Concepto" className="min-w-0 flex-1 rounded-xl border border-profundo/20 px-3 py-2" />
              <input value={monto} onChange={(e) => setMonto(e.target.value)} type="number" min="1" placeholder="$" className="w-20 rounded-xl border border-profundo/20 px-3 py-2" />
              <button className="tap rounded-xl bg-verde px-3 text-white" aria-label="Agregar"><Plus /></button>
            </div>
          </form>

          {eventos.length > 0 && (
            <section className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              <p className="mb-2 font-bold">Actividad en vivo</p>
              {eventos.map((ev) => <p key={ev.id} className="entra text-xs">• {ev.texto} <span className="text-profundo/50">{hace(ev.hora)}</span></p>)}
            </section>
          )}

          <button onClick={() => { navigator.clipboard?.writeText(hogar.codigo); toast("Código copiado 📋"); }} className="tap flex items-center justify-between rounded-2xl border-2 border-dashed border-profundo/30 p-4 text-left">
            <span className="text-sm">Comparte este código con tu familia<br /><b className="font-display text-2xl tracking-widest">{hogar.codigo}</b></span>
            <Copy />
          </button>
        </>
      )}

      {modal && <SendModal hogarId={hogar.id} disponible={Number(cap.puedes_enviar)} onClose={() => setModal(false)} onSent={refrescar} />}
      <Footer />
    </main>
  );
}

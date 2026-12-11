import Link from "next/link";
import { FUENTES } from "@/lib/fuentes";

const PASOS = [
  { e: "📝", t: "Registra", d: "Tus ingresos y gastos del mes" },
  { e: "🧮", t: "Calcula", d: "Cuánto puedes enviar, con colchón del 10%" },
  { e: "✈️", t: "Envía", d: "Tu familia lo ve en vivo y confirma" },
];
const ARQ = [
  { t: "GitHub", d: "Código público" },
  { t: "Vercel", d: "Despliegue en cada push" },
  { t: "Supabase", d: "Auth · Postgres + RLS · RPC · Realtime" },
];

export default function ComoFunciona() {
  return (
    <main className="flex flex-1 flex-col gap-6 pt-8 pb-10">
      <Link href="/" className="font-display text-2xl font-extrabold">✈️ Pa&apos;llá</Link>
      <h1 className="font-display text-4xl font-extrabold">Cómo funciona</h1>
      <div className="flex flex-col gap-3">
        {PASOS.map((p, i) => (
          <div key={p.t} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <span className="text-4xl">{p.e}</span>
            <div><p className="font-display text-xl font-bold">{i + 1}. {p.t}</p><p className="text-sm text-profundo/70">{p.d}</p></div>
          </div>
        ))}
      </div>
      <h2 className="font-display text-2xl font-extrabold">Arquitectura</h2>
      <div className="flex flex-col items-stretch gap-1">
        {ARQ.map((a, i) => (
          <div key={a.t} className="flex flex-col items-center">
            <div className="w-full rounded-2xl bg-gradient-to-br from-verde to-profundo p-4 text-center text-white">
              <p className="font-display text-xl font-bold">{a.t}</p><p className="text-xs text-white/80">{a.d}</p>
            </div>
            {i < ARQ.length - 1 && <span className="text-2xl text-verde">↓</span>}
          </div>
        ))}
      </div>
      <h2 className="font-display text-2xl font-extrabold">Fuentes</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {FUENTES.map((f) => (
          <li key={f.dato} className="rounded-xl bg-white p-3 shadow-sm"><b>{f.dato}:</b> {f.valor}<br /><span className="text-xs text-profundo/60">{f.fuente}</span></li>
        ))}
      </ul>
      <p className="text-xs text-profundo/60">Los datos de usuarios y movimientos son de demostración.</p>
    </main>
  );
}

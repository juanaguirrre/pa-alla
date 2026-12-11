"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plane, Users } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CountUp } from "@/components/CountUp";
import { Footer } from "@/components/Footer";
import { useToast } from "@/components/Toast";
import { REMESAS_2025_MDD } from "@/lib/fuentes";

export default function Landing() {
  const sb = supabaseBrowser();
  const router = useRouter();
  const toast = useToast();
  const [ok, setOk] = useState<boolean | null>(null);
  const [cargando, setCargando] = useState<string | null>(null);

  useEffect(() => {
    sb.rpc("estadisticas_publicas").then(({ error }: { error: unknown }) => setOk(!error));
  }, [sb]);

  async function pruebala() {
    setCargando("anon");
    const { data: s } = await sb.auth.getSession();
    if (!s.session) {
      const { error } = await sb.auth.signInAnonymously();
      if (error) {
        setCargando(null);
        return toast("Hay mucha gente probando. Usa la “Demo de escenario” 🙌", "error");
      }
    }
    const { error } = await sb.rpc("crear_hogar_demo");
    if (error) {
      setCargando(null);
      return toast("No pudimos crear tu hogar demo. Intenta de nuevo.", "error");
    }
    router.push("/migrante");
  }

  async function escenario(quien: "migrante" | "familia") {
    setCargando(quien);
    await sb.auth.signOut();
    const { error } = await sb.auth.signInWithPassword({ email: `${quien}@pa-alla.demo`, password: "PaAlla2026!" });
    if (error) {
      setCargando(null);
      return toast("No se pudo entrar a la demo de escenario.", "error");
    }
    router.push(`/${quien}`);
  }

  return (
    <main className="flex flex-1 flex-col gap-6 pt-8">
      <header className="flex items-center justify-between">
        <span className="font-display text-2xl font-extrabold">✈️ Pa&apos;llá</span>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm">
          {ok === null ? "Conectando…" : ok ? "🟢 Conectado a Supabase" : "🔴 Sin conexión"}
        </span>
      </header>

      <section className="entra">
        <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight">
          Envía lo justo, <span className="text-verde">sin quedarte corto.</span>
        </h1>
        <p className="mt-3 text-profundo/70">Calcula cuánto puedes mandar este mes. Tu familia lo ve llegar en tiempo real.</p>
      </section>

      <div className="entra rounded-3xl bg-gradient-to-br from-verde to-profundo p-5 text-white shadow-xl" style={{ animationDelay: ".1s" }}>
        <p className="text-sm text-white/80">Este mes puedes enviar</p>
        <p className="font-display text-5xl font-extrabold"><CountUp value={884} format={(n) => `$${Math.round(n)} USD`} /></p>
        <p className="text-white/80"><CountUp value={884 * 19.74} format={(n) => `≈ $${Math.round(n).toLocaleString("es-MX")} MXN`} /></p>
        <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs">Ingresos $2,800 − Gastos $1,540 − Colchón 10% $126 − Ya enviado $250</p>
      </div>

      <button onClick={pruebala} disabled={!!cargando} className="tap flex items-center justify-center gap-2 rounded-2xl bg-ambar py-5 font-display text-2xl font-extrabold text-profundo shadow-lg disabled:opacity-70">
        {cargando === "anon" ? <Loader2 className="animate-spin" /> : <Plane />} Pruébala ahora
      </button>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <p className="text-sm">En 2025, las familias en México recibieron</p>
        <p className="font-display text-4xl font-extrabold text-verde">
          <CountUp value={REMESAS_2025_MDD} ms={1600} format={(n) => Math.round(n).toLocaleString("es-MX")} />
          <span className="text-lg"> millones de dólares</span>
        </p>
        <p className="text-sm">en remesas.</p>
        <p className="mt-2 text-[11px] text-profundo/50">Fuente: Banco de México</p>
      </section>

      <div className="flex flex-col gap-2 text-sm">
        <div className="flex gap-2">
          <button onClick={() => escenario("migrante")} disabled={!!cargando} className="tap flex flex-1 items-center justify-center gap-1 rounded-xl border border-profundo/20 py-2">
            <Users size={14} /> Demo escenario: migrante
          </button>
          <button onClick={() => escenario("familia")} disabled={!!cargando} className="tap flex-1 rounded-xl border border-profundo/20 py-2">
            …familia
          </button>
        </div>
        <div className="flex justify-center gap-4 text-profundo/70 underline">
          <Link href="/auth">Crear mi cuenta</Link>
          <Link href="/auth">Iniciar sesión</Link>
          <Link href="/como-funciona">Cómo funciona</Link>
        </div>
      </div>
      <Footer salir={false} />
    </main>
  );
}

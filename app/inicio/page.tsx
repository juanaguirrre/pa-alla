"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { Footer } from "@/components/Footer";

export default function Inicio() {
  const sb = supabaseBrowser();
  const router = useRouter();
  const toast = useToast();
  const [codigo, setCodigo] = useState("");
  const [listo, setListo] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return router.replace("/auth");
      const { data: m } = await sb.from("miembros").select("rol").eq("user_id", u.user.id).limit(1).maybeSingle();
      if (m) return router.replace(`/${m.rol}`);
      setListo(true);
    })();
  }, [sb, router]);

  async function crear() {
    const { data: u } = await sb.auth.getUser();
    const { data: h, error } = await sb.from("hogares").insert({ nombre: "Mi hogar" }).select("id").single();
    if (error || !h) return toast("No se pudo crear el hogar", "error");
    const { error: e2 } = await sb.from("miembros").insert({ hogar_id: h.id, user_id: u.user!.id, rol: "migrante" });
    if (e2) return toast("No se pudo crear el hogar", "error");
    router.push("/migrante");
  }
  async function unirse() {
    const { error } = await sb.rpc("unirse_hogar", { p_codigo: codigo });
    if (error) return toast(error.message, "error");
    router.push("/familia");
  }

  if (!listo) return <p className="pt-20 text-center">Cargando…</p>;
  return (
    <main className="flex flex-1 flex-col gap-5 pt-10">
      <h1 className="font-display text-3xl font-extrabold">¿Quién eres?</h1>
      <button onClick={crear} className="tap rounded-2xl bg-verde p-5 text-left font-bold text-white">✈️ Soy migrante: crear mi hogar</button>
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="font-bold">🏡 Soy familia: unirme con código</p>
        <div className="mt-3 flex gap-2">
          <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="PALLA1" className="flex-1 rounded-xl border border-profundo/20 px-3 py-2 uppercase" />
          <button onClick={unirse} className="tap rounded-xl bg-profundo px-4 font-bold text-white">Unirme</button>
        </div>
      </div>
      <Footer />
    </main>
  );
}

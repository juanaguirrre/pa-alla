"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useHogar } from "@/lib/useHogar";
import { useToast } from "@/components/Toast";
import { LivePill } from "@/components/LivePill";
import { Footer } from "@/components/Footer";
import { FamiliaView } from "@/components/FamiliaView";
import { hora, mxn } from "@/lib/format";

export default function Familia() {
  const router = useRouter();
  const toast = useToast();
  const { estado, hogar, envios, vivo, refrescar } = useHogar({
    onEnvio: (e, t) => { if (t === "INSERT") toast(`¡Llegó un envío de ${mxn(e.monto_mxn)}! · ${hora(new Date())}`); },
  });

  useEffect(() => {
    if (estado === "sin-sesion") router.replace("/");
    if (estado === "sin-hogar") router.replace("/inicio");
  }, [estado, router]);

  if (estado === "cargando" || !hogar) return <p className="pt-24 text-center font-display text-xl">🏡 Cargando…</p>;

  return (
    <main className="flex flex-1 flex-col gap-4 pt-5">
      <header className="flex items-center justify-between">
        <span className="font-display text-xl font-extrabold">✈️ Pa&apos;llá</span>
        <LivePill vivo={vivo} />
      </header>
      <FamiliaView envios={envios} onChange={refrescar} />
      <p className="text-center text-xs text-profundo/60">🔒 Solo tu hogar ve esta información</p>
      <Footer />
    </main>
  );
}

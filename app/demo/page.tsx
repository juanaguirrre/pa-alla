"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CountUp } from "@/components/CountUp";
import { ICONO, hace, mxn } from "@/lib/format";
import type { Actividad, Estadisticas } from "@/lib/types";

export default function Demo() {
  const sb = supabaseBrowser();
  const [st, setSt] = useState<Estadisticas>({ envios_hoy: 0, mxn_hoy: 0, hogares_activos: 0 });
  const [feed, setFeed] = useState<Actividad[]>([]);
  const [url, setUrl] = useState("https://pa-alla.vercel.app");

  useEffect(() => {
    setUrl(window.location.origin);
    const cargar = async () => {
      const [a, b] = await Promise.all([sb.rpc("estadisticas_publicas"), sb.rpc("actividad_publica")]);
      if (a.data?.[0]) setSt(a.data[0] as Estadisticas);
      if (b.data) setFeed(b.data as Actividad[]);
    };
    cargar();
    const t = setInterval(cargar, 3000);
    return () => clearInterval(t);
  }, [sb]);

  return (
    <div className="fixed inset-0 overflow-auto bg-gradient-to-br from-profundo to-verde p-6 text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
        <div>
          <p className="font-display text-5xl font-extrabold">✈️ Pa&apos;llá</p>
          <p className="text-xl text-white/80">Envía lo justo, sin quedarte corto.</p>
          <p className="mt-8 text-lg">El público ya envió</p>
          <p className="font-display text-6xl font-extrabold text-ambar md:text-7xl"><CountUp value={Number(st.mxn_hoy)} format={mxn} /></p>
          <p className="text-lg">{st.envios_hoy} envíos · {st.hogares_activos} hogares</p>
          <ul className="mt-6 flex flex-col gap-2">
            {feed.map((f, i) => (
              <li key={f.created_at + i} className="entra rounded-xl bg-white/10 px-4 py-2">
                Alguien envió <b>{mxn(f.monto_mxn)}</b> para {ICONO[f.destino]} {f.destino} · <span className="text-white/60">{hace(f.created_at)}</span>
              </li>
            ))}
            {feed.length === 0 && <li className="text-white/60">Esperando el primer envío… 👀</li>}
          </ul>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-3xl bg-white p-5"><QRCodeSVG value={url} size={300} fgColor="#14532d" /></div>
          <p className="font-display text-3xl font-extrabold">Escanéalo y pruébala ahora</p>
          <p className="text-white/70">{url.replace("https://", "")}</p>
          <Link href="/como-funciona" className="text-sm underline">Cómo funciona</Link>
          <p className="text-xs text-white/50">Datos de demostración · Hecho con Supabase</p>
        </div>
      </div>
    </div>
  );
}

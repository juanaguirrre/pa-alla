"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import type { Capacidad, Envio, Hogar, Rol } from "@/lib/types";

export type Evento = { id: string; texto: string; hora: string };

// Carga el hogar del usuario, su capacidad de envío y sus envíos, y se suscribe a Realtime.
export function useHogar(opts?: { onEnvio?: (e: Envio, tipo: "INSERT" | "UPDATE") => void }) {
  const sb = supabaseBrowser();
  const [estado, setEstado] = useState<"cargando" | "sin-sesion" | "sin-hogar" | "listo" | "error">("cargando");
  const [hogar, setHogar] = useState<Hogar | null>(null);
  const [rol, setRol] = useState<Rol | null>(null);
  const [cap, setCap] = useState<Capacidad | null>(null);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [vivo, setVivo] = useState(false);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const cb = useRef(opts?.onEnvio);
  cb.current = opts?.onEnvio;

  const refrescar = useCallback(async (hid: string) => {
    const [c, e] = await Promise.all([
      sb.from("capacidad_envio").select("*").eq("hogar_id", hid).single(),
      sb.from("envios").select("*").eq("hogar_id", hid).order("created_at", { ascending: false }),
    ]);
    if (c.data) setCap(c.data as Capacidad);
    if (e.data) setEnvios(e.data as Envio[]);
  }, [sb]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return setEstado("sin-sesion");
      const { data: m, error } = await sb.from("miembros").select("hogar_id, rol, hogares(*)").eq("user_id", u.user.id).limit(1).maybeSingle();
      if (cancel) return;
      if (error) return setEstado("error");
      if (!m) return setEstado("sin-hogar");
      setRol(m.rol as Rol);
      setHogar(m.hogares as unknown as Hogar);
      await refrescar(m.hogar_id);
      if (!cancel) setEstado("listo");
    })();
    return () => { cancel = true; };
  }, [sb, refrescar]);

  useEffect(() => {
    if (!hogar) return;
    const ch = sb
      .channel(`envios-${hogar.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "envios", filter: `hogar_id=eq.${hogar.id}` }, (p: RealtimePostgresChangesPayload<Envio>) => {
        const e = p.new as Envio;
        if (p.eventType === "INSERT" || p.eventType === "UPDATE") {
          setEventos((s) => [{
            id: `${e.id}-${p.eventType}-${Date.now()}`,
            texto: p.eventType === "INSERT" ? `Envío de ${Math.round(e.monto_mxn).toLocaleString("es-MX")} MXN para ${e.destino}` : `Recibido: ${Math.round(e.monto_mxn).toLocaleString("es-MX")} MXN ✅`,
            hora: new Date().toISOString(),
          }, ...s].slice(0, 6));
          cb.current?.(e, p.eventType);
        }
        refrescar(hogar.id);
      })
      .subscribe((s: string) => setVivo(s === "SUBSCRIBED"));
    return () => { sb.removeChannel(ch); };
  }, [sb, hogar, refrescar]);

  return { estado, hogar, rol, cap, envios, vivo, eventos, refrescar: () => hogar && refrescar(hogar.id) };
}

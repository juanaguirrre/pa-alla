"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

export default function Auth() {
  const sb = supabaseBrowser();
  const router = useRouter();
  const toast = useToast();
  const [entrar, setEntrar] = useState(true);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    const { error } = entrar
      ? await sb.auth.signInWithPassword({ email, password: pass })
      : await sb.auth.signUp({ email, password: pass });
    setCargando(false);
    if (error) return toast(error.message, "error");
    router.push("/inicio");
  }

  return (
    <main className="flex flex-1 flex-col gap-6 pt-10">
      <Link href="/" className="font-display text-2xl font-extrabold">✈️ Pa&apos;llá</Link>
      <h1 className="font-display text-3xl font-extrabold">{entrar ? "Iniciar sesión" : "Crear mi cuenta"}</h1>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <input required type="email" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-profundo/20 bg-white px-4 py-3" />
        <input required minLength={6} type="password" placeholder="Contraseña" value={pass} onChange={(e) => setPass(e.target.value)} className="rounded-xl border border-profundo/20 bg-white px-4 py-3" />
        <button disabled={cargando} className="tap rounded-xl bg-verde py-3 font-bold text-white disabled:opacity-60">{cargando ? "Un momento…" : entrar ? "Entrar" : "Crear cuenta"}</button>
      </form>
      <button onClick={() => setEntrar(!entrar)} className="text-sm underline">{entrar ? "¿No tienes cuenta? Créala" : "¿Ya tienes cuenta? Entra"}</button>
    </main>
  );
}

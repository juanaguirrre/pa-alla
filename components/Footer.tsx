"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export function Footer({ salir = true }: { salir?: boolean }) {
  const router = useRouter();
  return (
    <footer className="mt-auto flex items-center justify-between py-6 text-xs text-profundo/60">
      <span>Datos de demostración · Hecho con Supabase</span>
      {salir && (
        <button
          className="tap flex items-center gap-1 rounded-full px-2 py-1 hover:bg-profundo/5"
          onClick={async () => {
            await supabaseBrowser().auth.signOut();
            router.push("/");
          }}
        >
          <LogOut size={14} /> Salir
        </button>
      )}
    </footer>
  );
}

"use client";
import { createContext, useCallback, useContext, useState } from "react";

type T = { id: number; msg: string; tipo: "ok" | "error" };
const Ctx = createContext<(msg: string, tipo?: "ok" | "error") => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const push = useCallback((msg: string, tipo: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, msg, tipo }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto flex max-w-[430px] flex-col gap-2 px-4">
        {items.map((t) => (
          <div key={t.id} className={`entra rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg ${t.tipo === "ok" ? "bg-profundo text-white" : "bg-red-600 text-white"}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function LivePill({ vivo }: { vivo: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${vivo ? "bg-verde/15 text-profundo" : "bg-ambar/20 text-amber-800"}`}>
      {vivo ? "🟢 En vivo" : "🟡 Reconectando…"}
    </span>
  );
}

const usdF = new Intl.NumberFormat("es-MX", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const mxnF = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const usd = (n: number) => usdF.format(Number(n) || 0).replace("USD", "").trim() + " USD";
export const mxn = (n: number) => mxnF.format(Number(n) || 0) + " MXN";
export const hora = (d: string | Date) =>
  new Date(d).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
export function hace(d: string) {
  const s = Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 1000));
  if (s < 60) return `hace ${s} s`;
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  return `hace ${Math.round(s / 3600)} h`;
}
export const ICONO: Record<string, string> = { Escuela: "📚", Renta: "🏠", Ahorro: "🐷", Salud: "🩺" };
export const DESTINOS = ["Escuela", "Renta", "Ahorro", "Salud"] as const;

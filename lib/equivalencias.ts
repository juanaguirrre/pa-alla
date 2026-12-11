import { CANASTA_INEGI } from "./fuentes";

// Principal: oficial (INEGI). Las demás son estimaciones ilustrativas.
export function equivalencia(mxn: number) {
  const meses = mxn / CANASTA_INEGI;
  return `≈ ${meses.toFixed(1)} meses de canasta alimentaria para una persona (INEGI)`;
}
export function estimado(mxn: number, destino: string) {
  if (destino === "Escuela") return `≈ ${(mxn / 2500).toFixed(1)} colegiaturas de primaria (estimado)`;
  if (destino === "Salud") return `≈ ${Math.floor(mxn / 600)} consultas médicas (estimado)`;
  if (destino === "Renta") return `≈ ${Math.round((mxn / 5500) * 100)}% de una renta (estimado)`;
  return null;
}

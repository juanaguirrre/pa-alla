// Tipos del esquema de Supabase (proyecto Pa'llá)
export type Rol = "migrante" | "familia";
export type Destino = "Escuela" | "Renta" | "Ahorro" | "Salud";
export type Estado = "enviado" | "recibido";

export interface Hogar { id: string; nombre: string; codigo: string; creado_por: string | null }
export interface Miembro { hogar_id: string; user_id: string; rol: Rol }
export interface Movimiento { id: number; hogar_id: string; tipo: "ingreso" | "gasto"; concepto: string | null; monto_usd: number; fecha: string }
export interface Envio {
  id: number; hogar_id: string; monto_usd: number; tipo_cambio: number; monto_mxn: number;
  destino: Destino; estado: Estado; es_demo_seed: boolean; created_at: string;
}
export interface Capacidad { hogar_id: string; ingresos: number; gastos: number; enviado: number; colchon: number; puedes_enviar: number }
export interface Estadisticas { envios_hoy: number; mxn_hoy: number; hogares_activos: number }
export interface Actividad { monto_mxn: number; destino: Destino; created_at: string }

// Datos ficticios de demostración. Uso: npx tsx scripts/seed.ts  (idempotente: resetea la demo)
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const PASS = "PaAlla2026!";

async function usuario(email: string, nombre: string, ciudad: string) {
  const { data } = await sb.auth.admin.listUsers({ perPage: 1000 });
  const existe = data.users.find((u) => u.email === email);
  if (existe) return existe.id;
  const { data: c, error } = await sb.auth.admin.createUser({
    email, password: PASS, email_confirm: true, user_metadata: { nombre, ciudad },
  });
  if (error) throw error;
  return c.user!.id;
}

function fechaMes(dia: number) {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(Math.min(dia, d.getDate())).padStart(2, "0")}`;
}

async function main() {
  const mig = await usuario("migrante@pa-alla.demo", "Carlos (demo)", "Houston");
  const fam = await usuario("familia@pa-alla.demo", "Familia de Carlos (demo)", "Puebla");

  let { data: h } = await sb.from("hogares").select("id").eq("codigo", "PALLA1").maybeSingle();
  if (!h) {
    const r = await sb.from("hogares").insert({ nombre: "Familia Hernández (demo)", codigo: "PALLA1", creado_por: mig }).select("id").single();
    if (r.error) throw r.error;
    h = r.data;
  }
  const hid = h!.id;
  await sb.from("miembros").upsert([
    { hogar_id: hid, user_id: mig, rol: "migrante" },
    { hogar_id: hid, user_id: fam, rol: "familia" },
  ]);
  await sb.from("movimientos").delete().eq("hogar_id", hid);
  await sb.from("envios").delete().eq("hogar_id", hid);

  const mov = [
    ["ingreso", "Sueldo semana 1", 700, 1], ["ingreso", "Sueldo semana 2", 700, 8],
    ["ingreso", "Sueldo semana 3", 700, 15], ["ingreso", "Sueldo semana 4", 700, 22],
    ["gasto", "Renta", 900, 1], ["gasto", "Comida", 380, 5], ["gasto", "Transporte", 160, 3],
    ["gasto", "Teléfono", 55, 4], ["gasto", "Otros", 45, 6],
  ] as const;
  const r1 = await sb.from("movimientos").insert(mov.map(([tipo, concepto, monto_usd, dia]) => ({ hogar_id: hid, tipo, concepto, monto_usd, fecha: fechaMes(dia) })));
  if (r1.error) throw r1.error;
  const r2 = await sb.from("envios").insert([
    { hogar_id: hid, monto_usd: 150, tipo_cambio: 19.74, destino: "Escuela", estado: "recibido", es_demo_seed: true },
    { hogar_id: hid, monto_usd: 100, tipo_cambio: 19.74, destino: "Salud", estado: "recibido", es_demo_seed: true },
  ]);
  if (r2.error) throw r2.error;
  console.log("✅ Demo lista: hogar PALLA1 con migrante@pa-alla.demo y familia@pa-alla.demo");
}

main().catch((e) => { console.error("❌", e.message ?? e); process.exit(1); });

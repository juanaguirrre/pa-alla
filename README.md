# ✈️ Pa'llá — Envía lo justo, sin quedarte corto

Millones de mexicanos en EE. UU. envían dinero a su familia "a ojo". Pa'llá calcula cuánto puedes enviar este mes sin quedarte corto (con un colchón del 10%), y tu familia en México lo ve **en tiempo real**, en pesos y con su destino (Escuela, Renta, Ahorro, Salud).

> Todos los datos de usuarios son **ficticios** (datos de demostración).

- **App:** https://pa-alla.vercel.app
- **Repo:** https://github.com/juanaguirrre/Pa-All-

## Arquitectura

```
Laptop ──git push──▶ GitHub (repo público)
                          │ auto-deploy en cada push
                          ▼
                    Vercel (Next.js) ──▶ https://pa-alla.vercel.app
                          ▲
                variables de entorno
                          │
                    Supabase: Auth · Postgres + RLS · RPC · Realtime
```

## Funciones de Supabase usadas

| Función | Para qué |
|---|---|
| **Auth** | Email + contraseña e inicio **anónimo** ("Pruébala ahora": cada visitante tiene su propio hogar demo) |
| **Postgres + RLS** | `hogares`, `miembros`, `movimientos`, `envios`. Cada hogar solo ve lo suyo (`es_miembro()`) |
| **View** | `capacidad_envio`: ingresos − gastos − colchón 10% − ya enviado = puedes enviar |
| **RPC** | `crear_hogar_demo()`, `unirse_hogar(codigo)`, `estadisticas_publicas()`, `actividad_publica()` |
| **Realtime** | `envios` en la publicación: la familia ve llegar el dinero y el migrante ve el "Recibido ✅" en vivo |

Toda la lógica de negocio vive en la base (`supabase/migrations/001_init.sql`); el front solo la consume.

## Correr en local

```bash
cp .env.example .env.local   # llena las 3 variables
npm install
npx tsx scripts/seed.ts      # crea/resetea la demo (hogar PALLA1)
npm run dev
```

Stack: Next.js (App Router) + TypeScript + Tailwind · `@supabase/ssr` · Vercel.

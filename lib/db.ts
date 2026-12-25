import postgres from "postgres";

type Row = Record<string, any>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `create table if not exists orders (
  code text primary key, created_at timestamptz not null default now(),
  name text not null, phone text not null, email text not null default '', zone text not null,
  city text not null, address text not null, notes text not null default '',
  items text not null, subtotal int not null, discount int not null, shipping int not null, total int not null,
  method text not null, payment_status text not null, status text not null default 'new',
  instapay_ref text not null default '', paymob_order_id text not null default '', access_key text not null)`;

export const dbAvailable = () => !!(process.env.DATABASE_URL || process.env.POSTGRES_URL) || !process.env.VERCEL;

const g = globalThis as unknown as { db?: Promise<Query> };

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  let q: Query;
  if (url) {
    const sql = postgres(url, { prepare: false, max: 3 });
    q = async (t, p = []) => [...(await sql.unsafe(t, p as never[]))];
  } else {
    if (process.env.VERCEL) throw new Error("DATABASE_URL is not set");
    const { PGlite } = await import("@electric-sql/pglite"); // local development only
    const lite = new PGlite(".data");
    q = async (t, p = []) => (await lite.query<Row>(t, p)).rows;
  }
  await q(SCHEMA);
  return q;
}

export async function db(text: string, params?: unknown[]) {
  g.db ??= connect().catch((e) => { g.db = undefined; throw e; });
  return (await g.db)(text, params);
}

"use client";
import { useEffect, useState } from "react";
import { RANGES, type Stats } from "@/lib/admin.ts";

const egp = (n: number) => `${n.toLocaleString("en")} EGP`;
const date = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const METHOD: Record<string, string> = { cod: "Cash on delivery", instapay: "InstaPay", paymob: "Card (Paymob)" };

function Bars({ title, unit, rows }: { title: string; unit: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="panel"><h3>{title} <span className="muted">({unit})</span></h3>
      {rows.length ? rows.map(([name, n]) => (
        <div className="hbar" key={name}><span>{name}</span><strong>{n}</strong><i style={{ width: `${(n / max) * 100}%` }} /></div>
      )) : <p className="muted">No sales yet.</p>}
    </section>
  );
}

export default function Analytics({ onAuth }: { onAuth: () => void }) {
  const [days, setDays] = useState(30);
  const [s, setS] = useState<(Stats & { todo: { fresh: number; verify: number } }) | null>(null);
  const [error, setError] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    let current = true;
    setHover(null); setError(false);
    fetch(`/api/admin?days=${days}`).then(async (r) => {
      if (r.status === 401) return onAuth();
      if (!r.ok) throw new Error();
      const v = await r.json();
      if (current) setS(v);
    }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [days]);

  const max = Math.max(1, ...(s?.daily.map((d) => d.sales) ?? []));
  const at = s && hover !== null ? s.daily[hover] : null;
  return (
    <>
      <div className="row">{RANGES.map((d) => <button key={d} className={`btn small ${d === days ? "" : "ghost"}`} aria-pressed={d === days} onClick={() => setDays(d)}>Last {d} days</button>)}</div>
      {error && <p className="error" role="alert">Could not load analytics. Reload the page.</p>}
      {!s ? !error && <p>Loading…</p> : <>
        <p>Needs action now: <strong>{s.todo.fresh}</strong> new orders · <strong>{s.todo.verify}</strong> InstaPay transfers to check</p>
        <div className="tiles">
          {[["Sales", egp(s.sales)], ["Orders", s.orders], ["Average order", egp(s.average)], ["Marked paid", egp(s.collected)], ["Cancelled orders", s.cancelled]].map(([k, v]) =>
            <div className="panel" key={k}><span className="muted">{k}</span><strong>{v}</strong></div>)}
        </div>
        <section className="panel">
          <h3>Sales per day</h3>
          <p className="muted">{at ? `${date(at.day)}: ${egp(at.sales)}, ${at.orders} orders` : `Highest day: ${egp(Math.max(...s.daily.map((d) => d.sales)))}`}</p>
          <div className="days" aria-hidden="true" onMouseLeave={() => setHover(null)}>
            {s.daily.map((d, i) => <div key={d.day} className={hover === i ? "on" : ""} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}><i style={{ height: `${(d.sales / max) * 100}%` }} /></div>)}
          </div>
          <div className="ends muted"><span>{date(s.daily[0].day)}</span><span>{date(s.daily[s.daily.length - 1].day)}</span></div>
          <details><summary>Show as table</summary>
            <table><thead><tr><th>Day</th><th>Orders</th><th>Sales</th></tr></thead>
              <tbody>{s.daily.filter((d) => d.orders).map((d) => <tr key={d.day}><td>{date(d.day)}</td><td>{d.orders}</td><td>{egp(d.sales)}</td></tr>)}</tbody></table>
          </details>
        </section>
        <div className="panels">
          <Bars title="Best sellers" unit="units" rows={s.products} />
          <Bars title="Delivery area" unit="orders" rows={s.zones} />
          <Bars title="Payment method" unit="orders" rows={s.methods.map(([m, n]) => [METHOD[m] ?? m, n])} />
        </div>
        <p className="muted">Sales include delivery fees and leave out cancelled orders, failed payments and unfinished card payments. Days follow Cairo time.</p>
      </>}
    </>
  );
}

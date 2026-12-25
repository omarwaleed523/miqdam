"use client";
import { useEffect, useRef, useState } from "react";
import { describe } from "@/lib/pricing.ts";
import { canDelete, ORDER_STATUS, PAYMENT_STATUS } from "@/lib/admin.ts";
import Analytics from "./analytics.tsx";

export default function Admin() {
  const [orders, setOrders] = useState<any[] | null>(null);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<"orders" | "analytics">("orders");
  const [filter, setFilter] = useState({ q: "", status: "" });
  const latest = useRef(0);
  const query = new URLSearchParams(filter).toString();

  async function load() {
    const n = ++latest.current;
    const res = await fetch(`/api/admin?${query}`).catch(() => null);
    if (n !== latest.current) return; // a newer search is already running
    if (res?.ok) { setOrders(await res.json()); return setMsg(""); }
    if (res?.status === 401) return setOrders(null);
    setMsg(res?.status === 503 ? "Set ADMIN_PASSWORD (10+ characters) to enable the admin page." : "Could not load orders. Try again.");
  }
  useEffect(() => { load(); }, [query]);

  async function send(method: string, body: object) {
    const res = await fetch("/api/admin", { method, body: JSON.stringify(body) }).catch(() => null);
    await load();
    if (!res?.ok) setMsg("That change was not saved. Try again.");
  }

  if (!orders) return (
    <form className="narrow" onSubmit={async (e) => {
      e.preventDefault();
      const res = await fetch("/api/admin", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      if (res.ok) load(); else setMsg("Wrong password.");
    }}>
      <h1>Admin</h1><label>Password<input type="password" name="password" required /></label><button className="btn">Sign in</button><p className="error">{msg}</p>
    </form>
  );
  const select = (label: string, value: string, options: string[], on: (v: string) => void) => <select aria-label={label} value={value} onChange={(e) => on(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  return (
    <div dir="ltr">
      <div className="row" style={{ paddingTop: "1rem" }}>
        {(["orders", "analytics"] as const).map((x) => <button key={x} className={`btn small ${tab === x ? "" : "ghost"}`} aria-pressed={tab === x} onClick={() => setTab(x)}>{x === "orders" ? "Orders" : "Analytics"}</button>)}
        <button className="link" onClick={async () => { await send("POST", { logout: true }); }}>Sign out</button>
      </div>
      {tab === "analytics" ? <><h1>Analytics</h1><Analytics onAuth={() => setOrders(null)} /></> : <>
        <h1>Orders ({orders.length}{orders.length === 200 && "+"})</h1>
        <div className="filters">
          <input type="search" aria-label="Search orders" placeholder="Order number, name, phone or city" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} />
          <select aria-label="Filter by status" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All statuses</option>{ORDER_STATUS.map((o) => <option key={o}>{o}</option>)}
          </select>
          <a className="btn ghost" href={`/api/admin?format=csv&${query}`} download>Export CSV</a>
        </div>
        {msg && <p className="error" role="alert">{msg}</p>}
        {orders.length === 200 && <p className="muted">Showing the newest 200. Search to find older ones; the CSV has them all.</p>}
        {!orders.length && <p>No orders match.</p>}
        {orders.map((o) => (
          <article className="order" key={o.code}>
            <p><strong>{o.code}</strong> · {new Date(o.created_at).toLocaleString()} · {o.total} EGP · {o.method} {o.instapay_ref && `· ref ${o.instapay_ref}`}</p>
            <p><bdi>{o.name}</bdi> · <a href={`tel:${o.phone}`}>{o.phone}</a> · <a href={`https://wa.me/2${o.phone}`} target="_blank" rel="noreferrer">WhatsApp</a> · <bdi>{o.city}, {o.address}</bdi> {o.notes && <>· <bdi>{o.notes}</bdi></>}</p>
            <ul>{JSON.parse(o.items).map((i: any, n: number) => <li key={n}>{i.qty} × {describe(i)}</li>)}</ul>
            <div className="row">
              {select("Order status", o.status, ORDER_STATUS, (v) => send("PATCH", { code: o.code, status: v }))}
              {select("Payment status", o.payment_status, PAYMENT_STATUS, (v) => send("PATCH", { code: o.code, payment_status: v }))}
              {canDelete(o) && <button className="link error" onClick={() => { if (confirm(`Delete order ${o.code} forever?`)) send("DELETE", { code: o.code }); }}>Delete</button>}
            </div>
          </article>
        ))}
      </>}
    </div>
  );
}

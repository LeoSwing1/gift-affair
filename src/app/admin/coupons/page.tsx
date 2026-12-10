"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { COUPONS, type Coupon } from "@/lib/site";

type Row = Coupon & { active?: boolean };

const describe = (c: Row) =>
  c.type === "shipping" ? "Free delivery"
  : c.type === "percent" ? `${c.value}% off`
  : `₹${c.value.toLocaleString("en-IN")} off`;

/** Admin editor for discount codes. Mirrors the notices editor. */
export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Row[]>([]);
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch("/api/coupons")
      .then(r => r.json())
      .then(d => { setCoupons(d.coupons ?? COUPONS); setSource(d.source ?? ""); })
      .catch(() => setCoupons(COUPONS));
  }, []);

  const update = (i: number, patch: Partial<Row>) =>
    setCoupons(list => list.map((c, x) => (x === i ? { ...c, ...patch } : c)));

  const move = (i: number, by: number) =>
    setCoupons(list => {
      const next = [...list];
      const t = i + by;
      if (t < 0 || t >= next.length) return list;
      [next[i], next[t]] = [next[t], next[i]];
      return next;
    });

  const duplicates = new Set(
    coupons.map(c => c.code.trim().toUpperCase())
      .filter((c, i, all) => c && all.indexOf(c) !== i)
  );

  async function save() {
    setBusy(true); setNote("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ coupons })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setNote(`Published ${data.count} code${data.count === 1 ? "" : "s"}. The cart and checkout pick these up on the next load.`);
      setSource("database");
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="setup-page">
      <header className="setup-head">
        <span className="eyebrow">DISCOUNTS &amp; VOUCHERS</span>
        <h1>Coupon codes</h1>
        <p>
          Codes customers can enter in the cart. The checkout re-checks every code on the server,
          so a changed price here is the one that is charged.
          {source === "defaults" && <> Currently showing the built-in defaults — publish below to take over.</>}
        </p>
      </header>

      <section className="setup-block">
        <div className="notice-editor coupon-editor">
          {coupons.map((c, i) => (
            <div className="notice-row" key={i}>
              <span className="notice-row__grip">{describe(c)}</span>
              <div className="notice-row__fields coupon-fields">
                <input
                  value={c.code}
                  onChange={e => update(i, { code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })}
                  placeholder="FIRST10"
                  maxLength={24}
                  aria-label="Code"
                  aria-invalid={duplicates.has(c.code.toUpperCase())}
                />
                <input
                  value={c.label}
                  onChange={e => update(i, { label: e.target.value })}
                  placeholder="10% off your first gift"
                  maxLength={120}
                  aria-label="Description shown to the customer"
                />
                <select value={c.type} onChange={e => update(i, { type: e.target.value as Coupon["type"] })} aria-label="Discount type">
                  <option value="percent">% off</option>
                  <option value="flat">₹ off</option>
                  <option value="shipping">Free delivery</option>
                </select>
                <input
                  type="number" min={0} max={c.type === "percent" ? 100 : undefined}
                  value={c.type === "shipping" ? 0 : c.value}
                  disabled={c.type === "shipping"}
                  onChange={e => update(i, { value: Math.max(0, Number(e.target.value) || 0) })}
                  aria-label="Amount"
                />
                <input
                  type="number" min={0}
                  value={c.minCart}
                  onChange={e => update(i, { minCart: Math.max(0, Number(e.target.value) || 0) })}
                  aria-label="Minimum cart value in rupees"
                  placeholder="Min ₹"
                />
                <label className="admin-toggle">
                  <input type="checkbox" checked={c.active !== false} onChange={e => update(i, { active: e.target.checked })} />
                  <span>{c.active !== false ? "Live" : "Paused"}</span>
                </label>
              </div>
              <div className="notice-row__tools">
                <button onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                <button onClick={() => setCoupons(l => l.filter((_, x) => x !== i))} aria-label="Remove"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        {duplicates.size > 0 && (
          <p className="admin-error">Duplicate code{duplicates.size === 1 ? "" : "s"}: {[...duplicates].join(", ")}. Only the first of each is saved.</p>
        )}

        <div className="notice-editor__actions">
          <button
            className="chip"
            onClick={() => setCoupons(l => [...l, { code: "", label: "", type: "percent", value: 10, minCart: 0, active: true }])}
            disabled={coupons.length >= 40}
          >
            <Plus size={12} /> Add a code
          </button>
          <button className="button button-dark" onClick={save} disabled={busy}>
            {busy ? "PUBLISHING…" : "PUBLISH CODES"}
          </button>
        </div>

        {note && <p className="setup-done"><Check size={14} /> {note}</p>}
        <p className="small-print" style={{ marginTop: 14 }}>
          Publishing needs the database connected and an admin session. Without it the storefront keeps
          showing the defaults from <code>src/lib/site.ts</code>.
        </p>
      </section>

      <p className="setup-foot">
        <Link href="/admin">← Back to admin</Link> · <Link href="/admin/notices">Storefront notices</Link>
      </p>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, GripVertical, Plus, Trash2 } from "lucide-react";
import { DEFAULT_NOTICES } from "@/lib/site";

type Notice = { id: string; text: string; href?: string | null; tone?: string | null; active?: boolean };

/** Admin editor for the rotating bar that sits under the search. */
export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [source, setSource] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch("/api/notices?editor=1", { cache: "no-store" })
      .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not load notices"); return data; })
      .then(data => { setNotices(data.notices); setSource(data.source); setLoaded(true); })
      .catch(error => setNote(error.message || "Could not load notices. Refresh to retry."));
  }, []);

  const update = (i: number, patch: Partial<Notice>) =>
    setNotices(list => list.map((n, index) => index === i ? { ...n, ...patch } : n));

  const move = (i: number, by: number) =>
    setNotices(list => {
      const next = [...list];
      const target = i + by;
      if (target < 0 || target >= next.length) return list;
      [next[i], next[target]] = [next[target], next[i]];
      return next;
    });

  async function save() {
    setBusy(true); setNote("");
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ notices })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setNote(`Published ${data.count} notice${data.count === 1 ? "" : "s"}. The bar updates within a minute, or on the next page load.`);
      setSource("database");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="setup-page">
      <header className="setup-head">
        <span className="eyebrow">STOREFRONT NOTICES</span>
        <h1>The rotating bar</h1>
        <p>
          These appear under the search bar on every page, rotating every few seconds.
          {source === "defaults" && <> Currently showing the built-in defaults — publish below to take over.</>}
        </p>
      </header>

      <section className="setup-block">
        {!loaded && !note && <p role="status">Loading notices…</p>}
        <div className="notice-editor">
          {notices.map((notice, i) => (
            <div className="notice-row" key={i}>
              <span className="notice-row__grip"><GripVertical size={14} /></span>
              <div className="notice-row__fields">
                <input
                  value={notice.text}
                  onChange={e => update(i, { text: e.target.value })}
                  placeholder="Free delivery on orders over ₹1,500"
                  maxLength={160}
                />
                <input
                  value={notice.href ?? ""}
                  onChange={e => update(i, { href: e.target.value })}
                  placeholder="Link (optional) e.g. /shop"
                />
                <select value={notice.tone ?? ""} onChange={e => update(i, { tone: e.target.value || null })}>
                  <option value="">Normal</option>
                  <option value="alert">Alert</option>
                </select>
              </div>
              <label><input type="checkbox" checked={notice.active !== false} onChange={e => update(i, { active: e.target.checked })} /> Visible</label>
              <div className="notice-row__tools">
                <button onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                <button onClick={() => setNotices(list => list.filter((_, x) => x !== i))} aria-label="Remove"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="notice-editor__actions">
          <button className="chip" disabled={!loaded || busy} onClick={() => setNotices(DEFAULT_NOTICES.map(n => ({ ...n, active: true })))}>Restore defaults</button>
          <button
            className="chip"
            onClick={() => setNotices(list => [...list, { id: `n${Date.now()}`, text: "", href: "", active: true }])}
            disabled={!loaded || busy || notices.length >= 8}
          >
            <Plus size={12} /> Add a notice
          </button>
          <button className="button button-dark" onClick={save} disabled={!loaded || busy || !notices.some(n => n.text.trim())}>
            {busy ? "PUBLISHING…" : "PUBLISH TO SITE"}
          </button>
        </div>

        {note && <p className="setup-done"><Check size={14} /> {note}</p>}
        <p className="small-print" style={{ marginTop: 14 }}>
          Uncheck Visible to hide a notice. Uncheck every notice to hide the entire bar. Keep at least one notice saved.
        </p>
      </section>

      <p className="setup-foot">
        <Link href="/admin">← Back to admin</Link> · <Link href="/admin/setup">Launch checklist</Link>
      </p>
    </main>
  );
}

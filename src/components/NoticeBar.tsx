"use client";

import {usePublicFeed} from "@/lib/public-feed";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { DEFAULT_NOTICES } from "@/lib/site";

type Notice = { id: string; text: string; href?: string | null; tone?: string | null };

/**
 * The rotating bar under the search. Shows store recommendations by
 * default and switches to whatever an admin has published, polled from
 * /api/notices. Falls back to DEFAULT_NOTICES when nothing is set.
 */
export default function NoticeBar() {
  const data = usePublicFeed<{notices:Notice[]}>("/api/notices");
  const notices: Notice[] = Array.isArray(data?.notices) ? data.notices : DEFAULT_NOTICES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || notices.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % notices.length), 4200);
    return () => window.clearInterval(timer);
  }, [paused, notices.length]);

  const notice = notices[index % notices.length];
  if (!notice) return null;

  const body = (
    <>
      <Megaphone size={13} aria-hidden="true" />
      <span key={notice.id}>{notice.text}</span>
    </>
  );

  return (
    <div
      className={`notice-bar ${notice.tone ? `notice-bar--${notice.tone}` : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="status"
      aria-live="polite"
    >
      {notice.href
        ? <Link className="notice-bar__item" href={notice.href}>{body}</Link>
        : <span className="notice-bar__item">{body}</span>}
      {notices.length > 1 && (
        <span className="notice-bar__dots" aria-hidden="true">
          {notices.map((n, i) => (
            <button key={n.id} className={i === index % notices.length ? "is-on" : ""} onClick={() => setIndex(i)} aria-label={`Notice ${i + 1}`} />
          ))}
        </span>
      )}
    </div>
  );
}

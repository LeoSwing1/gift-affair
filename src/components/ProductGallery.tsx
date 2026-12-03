"use client";

import { useState } from "react";
import { imageUrl } from "@/data/products";
import { CornerRibbon } from "@/components/Decor";

export default function ProductGallery({
  images,
  name,
  badge
}: {
  images: string[];
  name: string;
  badge?: string;
}) {
  const shots = (images?.length ? images : ["photo-1549465220-1a8b9238cd48"]).slice(0, 5);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  return (
    <div className="gallery">
      <div
        className={`gallery__main ${zoom ? "is-zoomed" : ""}`}
        onClick={() => setZoom(z => !z)}
        role="button"
        tabIndex={0}
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setZoom(z => !z); } }}
      >
        <img src={imageUrl(shots[active], 1300)} alt={`${name} — view ${active + 1}`} />
        {badge && <CornerRibbon>{badge.toUpperCase()}</CornerRibbon>}
        <span className="gallery__hint">{zoom ? "TAP TO ZOOM OUT" : "TAP TO ZOOM"}</span>
      </div>

      {shots.length > 1 && (
        <div className="gallery__thumbs" role="tablist" aria-label="Product images">
          {shots.map((shot, i) => (
            <button
              key={`${shot}-${i}`}
              role="tab"
              aria-selected={i === active}
              className={i === active ? "is-active" : ""}
              onClick={() => { setActive(i); setZoom(false); }}
            >
              <img src={imageUrl(shot, 320)} alt="" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

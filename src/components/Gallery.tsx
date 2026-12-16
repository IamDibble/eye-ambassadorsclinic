"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type Item = { src: string; label: string; alt: string; w: number; h: number };

export function Gallery({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const shift = useCallback(
    (d: number) => setOpen((i) => (i == null ? i : (i + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (open == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") shift(-1);
      if (e.key === "ArrowRight") shift(1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, shift]);

  const current = open == null ? null : items[open];

  return (
    <>
      <div className="gallery-grid">
        {items.map((item, i) => (
          <button
            key={item.src}
            type="button"
            className={`gallery-item fade-up${i === 0 ? " featured" : ""}`}
            onClick={() => setOpen(i)}
            aria-label={`Open photo: ${item.label}`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={i === 0 ? "(max-width: 600px) 100vw, 33vw" : "(max-width: 600px) 50vw, 33vw"}
              style={{ objectPosition: "center top" }}
            />
            <span className="gallery-overlay">
              <span className="gallery-lbl">{item.label}</span>
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.label}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <button type="button" className="lb-btn lb-close" onClick={close} aria-label="Close">
            ✕
          </button>
          <button type="button" className="lb-btn lb-prev" onClick={() => shift(-1)} aria-label="Previous photo">
            ←
          </button>
          <figure>
            <Image src={current.src} alt={current.alt} width={current.w} height={current.h} sizes="90vw" />
            <figcaption>{current.label}</figcaption>
          </figure>
          <button type="button" className="lb-btn lb-next" onClick={() => shift(1)} aria-label="Next photo">
            →
          </button>
        </div>
      )}
    </>
  );
}

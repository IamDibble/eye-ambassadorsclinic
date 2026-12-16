"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductImages({ images, name }: { images: string[]; name: string }) {
  const list = images.length > 0 ? images : ["/logo.png"];
  const [active, setActive] = useState(0);

  return (
    <div className="pd-gallery">
      <div className="pd-main">
        <Image src={list[active]} alt={name} fill priority sizes="(max-width: 960px) 100vw, 50vw" />
      </div>
      {list.length > 1 && (
        <div className="pd-thumbs">
          {list.map((src, i) => (
            <button
              key={src}
              type="button"
              className="pd-thumb"
              aria-pressed={i === active}
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setActive(i)}
            >
              <Image src={src} alt="" fill sizes="76px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

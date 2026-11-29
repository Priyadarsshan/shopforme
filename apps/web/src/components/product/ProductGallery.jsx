"use client";

import { useState } from "react";
import Image from "next/image";
import { imageUrl } from "@/lib/utils";

export default function ProductGallery({ images = [], productName }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [{ url: null, altText: productName }];

  return (
    <div>
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-3">
        <Image
          src={imageUrl(list[active]?.url)}
          alt={list[active]?.altText || productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
      {list.length > 1 && (
        <div className="flex gap-2">
          {list.map((img, i) => (
            <button
              key={img.id || i}
              onClick={() => setActive(i)}
              className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 ${active === i ? "border-brand-600" : "border-transparent"}`}
            >
              <Image src={imageUrl(img.url)} alt={img.altText || productName} fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

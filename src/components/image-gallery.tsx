"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

type ImageGalleryProps = {
  images: string[];
  alt: string;
  className?: string;
};

/** Product gallery with smooth crossfade between images. */
export function ImageGallery({ images, alt, className }: ImageGalleryProps) {
  const [index, setIndex] = useState(0);
  const safeImages = images.length > 0 ? images : ["/images/seed/products/packaging.svg"];
  const current = safeImages[Math.min(index, safeImages.length - 1)];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={current}
              alt={alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={index === 0}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2" role="tablist" aria-label="Product images">
          {safeImages.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Image ${i + 1} of ${safeImages.length}`}
              onClick={() => setIndex(i)}
              className={cn(
                "relative aspect-square w-16 overflow-hidden rounded-lg border transition-all",
                i === index
                  ? "border-gold ring-1 ring-gold/50"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { LightboxImage } from "@/components/blog/ImageLightbox";

// Its own chunk, fetched the first time an image is opened.
const ImageLightbox = dynamic(() => import("@/components/blog/ImageLightbox"), { ssr: false });

/**
 * Wraps an article's server-rendered HTML and opens its images in a lightbox.
 * The images become buttons here rather than in the HTML, so without
 * JavaScript they stay plain images. Linked images keep their link.
 */
export const ArticleImages = ({ children }: { children: ReactNode }) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef<HTMLImageElement[]>([]);
  // Null until the first image is opened, so the lightbox isn't loaded before.
  const [images, setImages] = useState<LightboxImage[] | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const elements = Array.from(bodyRef.current?.querySelectorAll("img") ?? []).filter((img) => !img.closest("a"));
    elementsRef.current = elements;
    elements.forEach((img, i) => {
      const action = `Open image ${i + 1} of ${elements.length}`;
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-haspopup", "dialog");
      img.setAttribute("aria-label", img.alt ? `${action}: ${img.alt}` : action);
      img.classList.add(
        "cursor-zoom-in",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-ring",
        "focus-visible:ring-offset-2",
        "focus-visible:ring-offset-background",
      );
    });
  }, []);

  /** Opens the lightbox if `target` is one of the article's images. */
  const openImage = (target: EventTarget) => {
    const clicked = elementsRef.current.indexOf(target as HTMLImageElement);
    if (clicked === -1) return false;
    setImages(
      elementsRef.current.map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.alt,
        width: img.naturalWidth,
        height: img.naturalHeight,
      })),
    );
    setIndex(clicked);
    setOpen(true);
    return true;
  };

  const onClick = (event: MouseEvent) => {
    openImage(event.target);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.key === "Enter" || event.key === " ") && openImage(event.target)) event.preventDefault();
  };

  return (
    <>
      <div ref={bodyRef} onClick={onClick} onKeyDown={onKeyDown}>
        {children}
      </div>
      {images && (
        <ImageLightbox
          images={images}
          open={open}
          onOpenChange={setOpen}
          index={index}
          onIndexChange={setIndex}
          onClosed={() => elementsRef.current[index]?.focus()}
        />
      )}
    </>
  );
};

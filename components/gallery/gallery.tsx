"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { copy } from "@/locales";
import type { Language } from "@/config/wedding";
import { galleryCaptions, type GalleryImage } from "@/config/images";
import { Icon, SectionHeading } from "@/components/ui/stationery";

export default function WeddingGallery({ language, images }: { language: Language; images: GalleryImage[] }) {
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const image = index === null ? undefined : images[index];
  const hasMultiple = images.length > 1;
  const albumClass = images.length === 1 ? "gallery-single" : images.length === 2 ? "gallery-duet" : "";

  function changeImage(direction: number) {
    if (hasMultiple) {
      setIndex((current) => current === null ? current : (current + direction + images.length) % images.length);
    }
  }

  function endSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || start.id !== event.pointerId) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      changeImage(dx < 0 ? 1 : -1);
    }
  }

  if (!images.length) return null;

  return (
    <section id="gallery" className="section section-gallery" data-reveal>
      <div className="page-width">
        <SectionHeading title={t.galleryTitle} />
        <div className={`gallery-grid ${albumClass}`}>
          {images.map((entry, position) => {
            const caption = galleryCaptions[entry.filename]?.[language];
            return (
              <figure key={entry.src}>
                <button
                  type="button"
                  className="gallery-image"
                  aria-label={caption ?? `${t.photo} ${position + 1}`}
                  aria-haspopup="dialog"
                  onClick={() => { setIndex(position); dialog.current?.showModal(); }}
                >
                  <Image alt="" src={entry.src} width={entry.width} height={entry.height}
                    sizes={hasMultiple ? "(min-width: 1100px) 33vw, 46vw" : "(min-width: 600px) 460px, 90vw"} />
                  <span className="image-expand"><Icon name="expand" /></span>
                </button>
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={t.galleryTitle}
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          changeImage(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <div className="lightbox-bar">
          <span className="lightbox-count" aria-live="polite">{index === null ? "" : `${index + 1} / ${images.length}`}</span>
          <button type="button" onClick={() => dialog.current?.close()} className="icon-button lightbox-close" aria-label={t.close}>
            <Icon name="close" />
          </button>
        </div>
        {image && (
          <figure
            className="lightbox-stage"
            onPointerDown={(event) => {
              if (event.isPrimary && event.pointerType !== "mouse") {
                swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              }
            }}
            onPointerUp={endSwipe}
            onPointerCancel={() => { swipeStart.current = null; }}
          >
            <div className="lightbox-picture" key={image.src}>
              <Image alt={galleryCaptions[image.filename]?.[language] ?? `${t.photo} ${(index ?? 0) + 1}`} src={image.src} width={image.width} height={image.height}
                sizes="(min-width: 1000px) 900px, 94vw" loading="eager" draggable={false} />
            </div>
            <figcaption>{galleryCaptions[image.filename]?.[language]}</figcaption>
          </figure>
        )}
        {hasMultiple && (
          <div className="lightbox-controls">
            <button type="button" onClick={() => changeImage(-1)} className="icon-button" aria-label={t.previous}><Icon name="left" /></button>
            <button type="button" onClick={() => changeImage(1)} className="icon-button" aria-label={t.next}><Icon name="right" /></button>
          </div>
        )}
      </dialog>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { copy } from "@/locales";
import { wedding, type Language } from "@/config/wedding";
import { Icon, SectionHeading } from "@/components/ui/stationery";

const images = wedding.gallery;

export default function WeddingGallery({ language }: { language: Language }) {
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const image = index === null ? undefined : images[index];
  const hasMultiple = images.length > 1;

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
        <div className={`gallery-grid ${images.length <= 2 ? "gallery-duet" : ""}`}>
          {images.map((entry, position) => (
            <figure key={entry.src} className={entry.featured ? "gallery-featured" : undefined}>
              <button
                type="button"
                className="gallery-image"
                aria-label={entry.caption[language]}
                aria-haspopup="dialog"
                onClick={() => { setIndex(position); dialog.current?.showModal(); }}
              >
                <Image alt="" src={entry.src} width={entry.width} height={entry.height}
                  sizes={entry.featured ? "(min-width: 1060px) 540px, (min-width: 520px) 50vw, 92vw" : "(min-width: 1060px) 380px, (min-width: 520px) 43vw, 48vw"} />
                <span className="image-expand"><Icon name="expand" /></span>
              </button>
              <figcaption>{entry.caption[language]}{entry.note?.[language] && <span className="gallery-note">{entry.note[language]}</span>}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={t.galleryTitle}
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
              <Image alt={image.caption[language]} src={image.src} width={image.width} height={image.height}
                sizes="(min-width: 1000px) 900px, 94vw" loading="eager" draggable={false} />
            </div>
            <figcaption>{image.caption[language]}{image.note?.[language] && <span className="gallery-note">{image.note[language]}</span>}</figcaption>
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

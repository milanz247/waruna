"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { copy } from "@/locales";
import { wedding, type Language } from "@/config/wedding";
import { Icon, SectionHeading } from "@/components/ui/stationery";

export default function WeddingGallery({ language }: { language: Language }) {
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const images = [
    { src: wedding.images.portrait, caption: t.portraitCaption, width: 1440, height: 1920 },
    { src: wedding.images.illustration, caption: t.illustrationCaption, width: 1024, height: 1024 },
  ];

  function changeImage(direction: number) {
    setIndex((current) => (current + direction + images.length) % images.length);
  }

  return (
    <section id="gallery" className="section section-gallery" data-reveal>
      <div className="page-width">
        <SectionHeading title={t.navigation.gallery} subtitle={t.galleryIntro} />
        <div className="gallery-grid">
          {images.map((image, position) => (
            <figure key={image.src}>
              <button
                type="button"
                className="gallery-image"
                aria-label={image.caption}
                aria-haspopup="dialog"
                onClick={() => { setIndex(position); dialog.current?.showModal(); }}
              >
                <Image alt="" src={image.src} fill sizes="(min-width: 760px) 420px, 90vw" />
                <span className="image-expand"><Icon name="expand" /></span>
              </button>
              <figcaption>{image.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={t.navigation.gallery}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") changeImage(-1);
          if (event.key === "ArrowRight") changeImage(1);
        }}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <div className="lightbox-content">
          <button type="button" onClick={() => dialog.current?.close()} className="icon-button lightbox-close" aria-label={t.close}><Icon name="close" /></button>
          <figure>
            <Image alt={images[index].caption} src={images[index].src} width={images[index].width} height={images[index].height} sizes="(min-width: 760px) 740px, 90vw" />
            <figcaption aria-live="polite">{images[index].caption}</figcaption>
          </figure>
          <div className="lightbox-controls">
            <button type="button" onClick={() => changeImage(-1)} className="icon-button" aria-label={t.previous}><Icon name="left" /></button>
            <button type="button" onClick={() => changeImage(1)} className="icon-button" aria-label={t.next}><Icon name="right" /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}

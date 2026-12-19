"use client";

import FallingParticles from "@/components/animations/falling-particles";
import { Illustration } from "@/components/animations/illustration";
import { useSoundtrack } from "@/hooks/use-soundtrack";
import { Languages, Utensils, Martini, ArrowUpRight, Flower2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copy } from "@/locales";
import { images, type PhotoManifest } from "@/config/images";
import { wedding, type Language } from "@/config/wedding";
import WeddingHero from "@/components/sections/hero";
import { useGuestInvitation } from "@/hooks/use-guest-invitation";
import WeddingGuestbook from "@/components/sections/guestbook";
import WeddingGallery from "@/components/gallery/gallery";
import WeddingRsvp from "@/components/sections/rsvp";
import { Flourish, Icon, Monogram, SectionHeading } from "@/components/ui/stationery";

type Text = typeof copy.en;
type Opening = "closed" | "opening" | "revealed";
const navSections = ["story", "details", "schedule", "venue", "gallery", "rsvp"] as const;

function Countdown({ text }: { text: Text }) {
  const [remaining, setRemaining] = useState<number>();

  useEffect(() => {
    const target = Date.parse(wedding.start);
    const update = () => setRemaining(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = remaining ?? 0;
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];

  return (
    <section id="countdown" className="countdown-section">
      <div className="page-width countdown-inner" data-reveal>
        <h2>{text.countdown}</h2>
        <Flourish />
        <dl className="countdown-grid">
          {text.units.map((unit, index) => (
            <div key={unit}>
              <dt>{unit}</dt>
              <dd>{remaining === undefined ? "—" : String(values[index]).padStart(2, "0")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function WeddingDetails({ text, language }: { text: Text; language: Language }) {
  const events = [
    { ...wedding.events.ceremony[language], venue: wedding.events.ceremony.venue, icon: "lotus" },
    { ...wedding.events.reception[language], venue: wedding.events.reception.venue, icon: "rings" },
  ] as const;

  return (
    <section id="details" className="section details-section" data-reveal>
      <div className="page-width">
        <SectionHeading title={text.detailsTitle} subtitle={text.detailsSubtitle} />
        <div className="event-grid">
          {events.map((event) => (
            <article key={event.icon} className="event-card">
              <span className="ornament-icon"><Icon name={event.icon} /></span>
              <h3>{event.title}</h3>
              <p className="event-subtitle">{event.subtitle}</p>
              <dl className="event-facts">
                <div><dt>{text.dateLabel}</dt><dd><time dateTime={wedding.date}>{text.date}</time></dd></div>
                <div><dt>{text.timeLabel}</dt><dd>{event.time}</dd></div>
                <div><dt>{text.venueLabel}</dt><dd>{event.venue}</dd></div>
              </dl>
              <a href="#venue" className="text-link">{text.directions} <Icon name="arrow" /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WeddingSchedule({ text, language }: { text: Text; language: Language }) {
  return (
    <section id="schedule" className="section schedule-section" data-reveal>
      <div className="page-width schedule-grid">
        <SectionHeading title={text.scheduleTitle} subtitle={text.scheduleSubtitle} />
        <ol className="schedule-list">
          {wedding.schedule[language].map((event, index) => (
            <li key={event.time}>
              <span className="timeline-icon" aria-hidden="true">{[Flower2, Martini, Utensils, ArrowUpRight].map((Symbol, position) =>
                index === position && <Symbol key={position} strokeWidth={1.4} />)}</span>
              <span>{event.time}</span>
              <div><h3>{event.title}</h3><p>{event.desc}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function WeddingInvitation({ photos, initialGuest = "" }: { photos: PhotoManifest; initialGuest?: string }) {
  const [language, setLanguage] = useState<Language>("en");
  const [opening, setOpening] = useState<Opening>("closed");
  const [menuOpen, setMenuOpen] = useState(false);
  const { music, paper, playing, setPlaying, toggleSound, beginOpening } = useSoundtrack();
  const heroTitle = useRef<HTMLHeadingElement>(null);
  const openingDialog = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const t = copy[language];
  const { guest, rsvpName, phase } = useGuestInvitation(initialGuest);
  const revealed = opening === "revealed";
  const showGallery = wedding.sections.gallery && photos.gallery.length > 0;
  const visibleSections = navSections.filter((entry) => entry === "gallery" ? showGallery :
    !(entry in wedding.sections) || wedding.sections[entry as keyof typeof wedding.sections]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (revealed) {
      heroTitle.current?.focus({ preventScroll: true });
      return;
    }

    openingDialog.current?.focus({ preventScroll: true });
    document.documentElement.classList.add("envelope-visible");
    return () => document.documentElement.classList.remove("envelope-visible");
  }, [revealed]);

  useEffect(() => {
    if (!revealed || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    document.querySelectorAll("[data-reveal]:not(.in-view)").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [revealed, phase]);

  useEffect(() => {
    if (opening !== "opening") return;
    const timer = window.setTimeout(() => setOpening("revealed"), 3400);
    return () => window.clearTimeout(timer);
  }, [opening]);

  function revealInvitation(skipAnimation: boolean) {
    if (opening === "closed") {
      // Start audio within the gesture so mobile browsers allow playback.
      beginOpening(!skipAnimation);
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOpening(skipAnimation || reduceMotion ? "revealed" : "opening");
  }

  const soundLabel = playing ? t.pauseMusic : t.playMusic;
  const soundButton = (floating = false) => wedding.audio.enabled && wedding.audio.music && (
    <button type="button" className={floating ? "icon-button music-floating" : "icon-button"} onClick={toggleSound} aria-label={soundLabel} title={soundLabel}>
      <Icon name={playing ? "volume" : "mute"} />
    </button>
  );
  const languageButton = (
    <button type="button" className="language-button" onClick={() => setLanguage(language === "en" ? "si" : "en")}>
      <Languages aria-hidden="true" /><span lang={language === "en" ? "si" : "en"}>{language === "en" ? "සිංහල" : "English"}</span>
    </button>
  );

  return (
    <>
      {wedding.audio.enabled && wedding.audio.music && <audio ref={music} src={wedding.audio.music} loop preload="metadata" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} />}
      {wedding.audio.paper && <audio ref={paper} src={wedding.audio.paper} preload="none" />}
      {!revealed && (
        <section
          className={`opening-screen ${opening === "opening" ? "is-opening" : ""}`}
          ref={openingDialog}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="envelope-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") revealInvitation(true);
            if (event.key !== "Tab") return;
            const controls = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
            const first = controls[0];
            const last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          }}
        >
          <Image className="opening-floral sprig-left" src={images.artwork.roses} alt="" width={850} height={638} sizes="(max-width: 520px) 60vw, 44vw" loading="eager" />
          <Image className="opening-floral sprig-right" src={images.artwork.roses} alt="" width={850} height={638} sizes="(max-width: 520px) 60vw, 44vw" loading="eager" />
          {opening === "opening" && <Illustration />}
          <div className="hero-petals" aria-hidden="true"><span /><span /><span /></div>
          <div className="opening-border" aria-hidden="true" />
          <div className="opening-tools">{languageButton}{soundButton()}</div>
          <div className="opening-layout page-width">
            <div className="opening-content">
              <div className="opening-heading"><Flourish />
                <p className="eyebrow">{t.invitation}</p>
                <h1 id="envelope-title" lang="en" translate="no">{wedding.couple.names}</h1>
                <div className="opening-date"><span /><time dateTime={wedding.date}>{t.overlayDate}</time><span /></div>
                {guest && <p className="guest-dedication"><span>{t.guestGreeting}</span> <bdi>{guest},</bdi></p>}
              </div>
              <div className="envelope-action">
                <button type="button" className="button button-primary envelope-button" onClick={() => revealInvitation(false)} disabled={opening === "opening"}>
                  {t.openInvitation} <Icon name="arrow" />
                </button>
                <span className="envelope" aria-hidden="true">
                  <span className="envelope-back" />
                  <span className="envelope-letter">
                    <Monogram />
                    <span lang="en">{wedding.couple.names}</span>
                    {guest && <span className="envelope-letter-guest"><bdi>{t.guestGreeting} {guest},</bdi></span>}
                  </span>
                  <span className="envelope-pocket" />
                  <span className="envelope-flap" />
                  <span className="wax-seal"><Monogram /></span>
                </span>
              </div>
              <button type="button" className="skip-opening" onClick={() => revealInvitation(true)}>{t.skipOpening}</button>
            </div>
          </div>
        </section>
      )}

      {revealed && wedding.effects.fallingPetals && <FallingParticles />}

      <div className="invitation-page" data-muted-decorations={!wedding.effects.ambientDecorations || undefined} inert={!revealed} aria-hidden={!revealed}>
        <a href="#main-content" className="skip-link">{t.skipContent}</a>
        <header className="site-header">
          <div className="page-width site-header-inner">
            <a className="brand" href="#hero" onClick={() => setMenuOpen(false)} aria-label={wedding.couple.monogram.join("") + " · " + wedding.couple.names} lang="en"><Monogram /></a>
            <nav id="wedding-navigation" className={`site-navigation ${menuOpen ? "menu-open" : ""}`} onKeyDown={(event) => {
              if (event.key === "Escape") { setMenuOpen(false); menuButton.current?.focus(); }
            }}>
              {visibleSections.map((section) => <a key={section} href={"#" + section} onClick={() => setMenuOpen(false)}>{t.navigation[section]}</a>)}
            </nav>
            <div className="header-controls">
              {languageButton}
              <button ref={menuButton} type="button" className="icon-button menu-toggle" aria-label={t.menu} aria-controls="wedding-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                <Icon name={menuOpen ? "close" : "menu"} />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <WeddingHero text={t} active={revealed} titleRef={heroTitle} guest={guest} phase={phase} showAlbum={showGallery} />

          {phase === "before" ? wedding.sections.countdown && <Countdown text={t} /> : (
            <section className="wedding-chapter" aria-labelledby="wedding-chapter-title" data-reveal>
              <div className="page-width">
                <Flourish />
                <h2 id="wedding-chapter-title">{t.phase[phase]}</h2>

              </div>
            </section>
          )}

          <section className="section invitation-note" data-reveal>
            <div className="page-width invitation-note-inner">
              <div className="note-image"><Image src={images.couple} alt={t.portraitCaption} {...photos.sizes.couple} sizes="(min-width: 760px) 490px, 92vw" /></div>
              <div className="note-copy">
                <Flourish />
                <p className="eyebrow">{t.tagline}</p>
                <h2>{language === "en" ? "Two Worlds, One Love" : "සාදර ඇරයුමයි!"}</h2>
                {guest && <p className="note-salutation">{t.guestGreeting} <bdi>{guest}</bdi>,</p>}
                <p>{t.coupleMessage}</p>
                <a href="#details" className="text-link">{t.detailsTitle} <Icon name="arrow" /></a>
              </div>
            </div>
          </section>

          {wedding.sections.couple && (
            <section id="couple" className="section couple-section" data-reveal>
              <div className="page-width">
                <SectionHeading title={t.coupleTitle} />
                <div className="couple-names"><h3>{t.bride}</h3><span aria-hidden="true">&amp;</span><h3>{t.groom}</h3></div>
              </div>
            </section>
          )}

          {wedding.sections.story && (
            <section id="story" className="section story-section" data-reveal>
              <div className="page-width">
                <SectionHeading title={t.storyTitle} subtitle={t.storySubtitle} />
                <ol className="story-list">
                  {wedding.story[language].map((chapter) => (
                    <li key={chapter.image}>
                      <div>
                        <div className="story-art">
                          <Image src={images.story[chapter.image]}
                            alt={photos.storyPlaceholders.includes(chapter.image) ? "" : chapter.title}
                            {...photos.sizes[chapter.image]} sizes="(min-width: 760px) 470px, 90vw" />
                        </div>
                        {photos.storyPlaceholders.includes(chapter.image) && <p className="story-image-note">{t.storyPlaceholder}</p>}
                      </div>
                      <div className="story-copy">
                        <Flourish />
                        <p className="eyebrow">{chapter.year}</p>
                        <h3>{chapter.title}</h3>
                        <p>{chapter.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          <WeddingDetails text={t} language={language} />
          <WeddingRsvp language={language} guestName={rsvpName} />
          {wedding.sections.schedule && <WeddingSchedule text={t} language={language} />}

          <section id="venue" className="section venue-section" data-reveal>
            <div className="page-width">
              <SectionHeading title={t.venueTitle} subtitle={t.venueSubtitle} />
              <figure className="venue-portrait">
                <Image src={images.venue} alt="" {...photos.sizes.venue}
                  sizes="(min-width: 1050px) 944px, 90vw" />
                <figcaption>{t.guestInfo.venueArt}</figcaption>
              </figure>
              <div className="venue-grid">
                <div className="venue-copy">
                  <span className="ornament-icon"><Icon name="pin" /></span>
                  <h3>{wedding.venue}</h3>
                  <p>{wedding.address}</p>
                  <p>{t.venueDescription}</p>
                  <a href={wedding.originalMap} target="_blank" rel="noopener noreferrer" className="button button-primary">{t.openMaps} <Icon name="arrow" /></a>
                  <a className="text-link" href={wedding.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}</a>
                </div>
                <div className="venue-map">
                  <iframe title={wedding.venue} loading="lazy" allowFullScreen src={wedding.mapEmbed} />
                </div>
              </div>
              {wedding.invitation.guestInformation && (
                <details className="guest-travel">
                  <summary>{t.guestInfo.title}</summary>
                  <p>{t.guestInfo.time}</p>
                  {wedding.sections.contacts && <p>{t.guestInfo.contact}</p>}
                </details>
              )}
              {wedding.sections.contacts && (
                <div className="direct-contacts">
                  <div><h3>{t.contactTitle}</h3><p>{t.contactSubtitle}</p></div>
                  <div className="contact-links">
                    {wedding.contacts.map((contact) => (
                      <a key={contact.name} href={"tel:+" + contact.whatsapp} className="text-link"><Icon name="phone" />{contact.name} <span>{contact.phone}</span></a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {showGallery && <WeddingGallery language={language} images={photos.gallery} />}
          {wedding.invitation.guestbook && <WeddingGuestbook language={language} />}
        </main>

        {revealed && soundButton(true)}

        <footer className="site-footer">
          <div className="page-width footer-inner" data-reveal>
            <Monogram /><p className="eyebrow" lang="en">Two Worlds, One Love</p>
            <h2>{t.footer}</h2>
            <p className="eyebrow">{t.withLove}</p>
            <p className="footer-signature" lang="en" translate="no">{wedding.couple.names}</p>
            <time dateTime={wedding.date}>{t.date}</time>
          </div>
        </footer>
      </div>
    </>
  );
}

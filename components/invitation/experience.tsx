"use client";

import { Illustration } from "@/components/animations/illustration";
import { useSoundtrack } from "@/components/audio/use-soundtrack";
import { Languages, Utensils, Martini, ArrowUpRight, Flower2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copy } from "@/locales";
import { wedding, type Language } from "@/config/wedding";
import WeddingGallery from "@/components/sections/gallery";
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

function WeddingDetails({ text }: { text: Text }) {
  const events = [
    { title: text.ceremonyTitle, subtitle: text.ceremonySubtitle, time: text.ceremonyTime, venue: wedding.venue, icon: "lotus" },
    { title: text.receptionTitle, subtitle: text.receptionSubtitle, time: text.receptionTime, venue: wedding.receptionVenue, icon: "rings" },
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

function WeddingSchedule({ text }: { text: Text }) {
  return (
    <section id="schedule" className="section schedule-section" data-reveal>
      <div className="page-width schedule-grid">
        <SectionHeading title={text.scheduleTitle} subtitle={text.scheduleSubtitle} />
        <ol className="schedule-list">
          {text.schedule.map((event, index) => (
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

export default function WeddingInvitation({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [opening, setOpening] = useState<Opening>("closed");
  const [menuOpen, setMenuOpen] = useState(false);
  const { music, paper, playing, setPlaying, toggleSound, beginOpening } = useSoundtrack();
  const [hasOpened, setHasOpened] = useState(false);
  const heroTitle = useRef<HTMLHeadingElement>(null);
  const openingDialog = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const t = copy[language];
  const revealed = opening === "revealed";
  const visibleSections = navSections.filter((entry) => !(entry in wedding.sections) || wedding.sections[entry as keyof typeof wedding.sections]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (revealed) {
      heroTitle.current?.focus({ preventScroll: true });
      if (!("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        }
      }, { threshold: 0.08 });
      document.querySelectorAll("[data-reveal]").forEach((section) => observer.observe(section));
      return () => observer.disconnect();
    }

    openingDialog.current?.focus({ preventScroll: true });
    document.documentElement.classList.add("envelope-visible");
    return () => document.documentElement.classList.remove("envelope-visible");
  }, [revealed]);

  useEffect(() => {
    if (opening !== "opening") return;
    const timer = window.setTimeout(() => setOpening("revealed"), 3400);
    return () => window.clearTimeout(timer);
  }, [opening]);

  function revealInvitation(skipAnimation: boolean) {
    if (opening === "closed") {
      // Start audio within the gesture so mobile browsers allow playback.
      beginOpening(!skipAnimation);
      setHasOpened(true);
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOpening(skipAnimation || reduceMotion ? "revealed" : "opening");
  }

  const soundLabel = playing ? t.pauseMusic : t.playMusic;
  const soundButton = wedding.audio.music && (
    <button type="button" className="icon-button" onClick={toggleSound} aria-label={soundLabel} title={soundLabel}>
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
      {wedding.audio.music && <audio ref={music} src={wedding.audio.music} loop preload="metadata" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} />}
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
          <Image className="jasmine sprig-left" src="/artwork/watercolor-jasmine.webp" alt="" width={770} height={645} loading="eager" />
          <Image className="jasmine sprig-right" src="/artwork/watercolor-jasmine.webp" alt="" width={770} height={645} loading="eager" />
          {opening === "opening" && <Illustration />}
          <div className="hero-petals" aria-hidden="true"><span /><span /><span /></div>
          <div className="opening-border" aria-hidden="true" />
          <div className="opening-tools">{languageButton}{soundButton}</div>
          <div className="opening-layout page-width">
            <div className="opening-content">
              <div className="opening-heading"><Flourish />
                <p className="eyebrow">{t.invitation}</p>
                <h1 id="envelope-title" lang="en" translate="no">{wedding.couple.names}</h1>
                <div className="opening-date"><span /><time dateTime={wedding.date}>{t.overlayDate}</time><span /></div>
              </div>
              <div className="envelope-action">
                <button type="button" className="button button-primary envelope-button" onClick={() => revealInvitation(false)} disabled={opening === "opening"}>
                  {t.openInvitation} <Icon name="arrow" />
                </button>
                <span className="envelope" aria-hidden="true">
                  <span className="envelope-back" />
                  <span className="envelope-letter"><Monogram /><span lang="en">{wedding.couple.names}</span></span>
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

      <div className="invitation-page" inert={!revealed} aria-hidden={!revealed}>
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
              {soundButton}
              <button ref={menuButton} type="button" className="icon-button menu-toggle" aria-label={t.menu} aria-controls="wedding-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                <Icon name={menuOpen ? "close" : "menu"} />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <section id="hero" className={`hero ${revealed && hasOpened ? "hero-entered" : ""}`}>
            <div aria-hidden="true" className="hero-petals"><span /><span /><span /></div>
            <div className="page-width hero-grid">
              <div className="hero-content">
                <Flourish />
                <p className="eyebrow hero-kicker">{t.tagline}</p>
                <h1 ref={heroTitle} tabIndex={-1} lang="en" translate="no" className="hero-names">
                  <span>{wedding.couple.shortNames[0]}</span>
                  <span className="hero-ampersand">&amp;</span>
                  <span>{wedding.couple.shortNames[1]}</span>
                </h1>
                <p className="hero-invite">{t.invite}</p>
                <div className="hero-date">
                  <time dateTime={wedding.date}>{t.date}</time>
                  <p>{wedding.location}</p>
                </div>
                <div className="hero-actions">
                  <a href="#rsvp" className="button button-primary">{t.heroRsvp} <Icon name="arrow" /></a>
                  <a href={wedding.calendar} download className="button button-outline"><Icon name="calendar" />{t.calendar}</a>
                </div>
              </div>
              {children}
            </div>
          </section>

          {wedding.sections.countdown && <Countdown text={t} />}

          <section className="section invitation-note" data-reveal>
            <div className="page-width invitation-note-inner">
              <div className="note-image"><Image src={wedding.images.lotus} alt="" fill sizes="(min-width: 760px) 460px, 92vw" /></div>
              <div className="note-copy">
                <Flourish />
                <p className="eyebrow">{t.tagline}</p>
                <h2>{language === "en" ? "A Love Story Without Borders" : "සාදර ඇරයුමයි!"}</h2>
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
                  {t.story.map((chapter) => (
                    <li key={chapter.year}>
                      <span className="timeline-dot" aria-hidden="true" />
                      <p className="eyebrow">{chapter.year}</p>
                      <h3>{chapter.title}</h3>
                      <p>{chapter.desc}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          <WeddingDetails text={t} />
          {wedding.sections.schedule && <WeddingSchedule text={t} />}

          <section id="venue" className="section venue-section" data-reveal>
            <div className="page-width">
              <div className="venue-grid">
                <div className="venue-copy">
                  <span className="ornament-icon"><Icon name="pin" /></span>
                  <p className="eyebrow">{t.venueSubtitle}</p>
                  <h2>{t.venueTitle}</h2>
                  <h3>{wedding.venue}</h3>
                  <p>{wedding.address}</p>
                  <p>{t.venueDescription}</p>
                  <a href={wedding.originalMap} target="_blank" rel="noopener noreferrer" className="button button-outline">{t.openMaps} <Icon name="arrow" /></a>
                  <a className="text-link" href={wedding.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}</a>
                </div>
                <div className="venue-map">
                  <iframe title={wedding.venue} loading="lazy" allowFullScreen src={wedding.mapEmbed} />
                </div>
              </div>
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

          {wedding.sections.gallery && <WeddingGallery language={language} />}
          <WeddingRsvp language={language} />
        </main>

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

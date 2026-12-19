"use client";

import Image from "next/image";
import { motion, type Variants } from "motion/react";
import type { RefObject } from "react";
import { wedding } from "@/config/wedding";
import type { copy } from "@/locales";
import { Flourish, Icon } from "@/components/ui/stationery";

const reveal: Variants = {
  waiting: { opacity: 0, y: 10 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.8, ease: [0.22, 0.61, 0.36, 1] },
  }),
};

export default function WeddingHero({ text, active, titleRef }: {
  text: typeof copy.en;
  active: boolean;
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <section id="hero" className={active ? "hero hero-entered" : "hero"} aria-labelledby="hero-title">
      <div className="hero-art" aria-hidden="true">
        <Image src={wedding.images.illustration} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />
        <div className="hero-light" />
      </div>
      <div className="jasmine-petals" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <motion.div className="hero-content page-width" initial={false}
        animate={active ? "visible" : "waiting"}>
        <motion.div className="hero-kicker" variants={reveal} custom={0.18}>
          <Flourish />
          <p className="eyebrow">{text.tagline}</p>
        </motion.div>
        <h1 id="hero-title" ref={titleRef} tabIndex={-1} lang="en" translate="no" className="hero-names">
          <motion.span variants={reveal} custom={0.36}>{wedding.couple.bride}</motion.span>
          <motion.span variants={reveal} custom={0.58} className="hero-ampersand">&amp;</motion.span>
          <motion.span variants={reveal} custom={0.78}>{wedding.couple.groom}</motion.span>
        </h1>
        <motion.p className="hero-invite" variants={reveal} custom={1}>{text.invite}</motion.p>
        <motion.div className="hero-date" variants={reveal} custom={1.12}>
          <time dateTime={wedding.date}>{text.date}</time>
          <p>{wedding.location}</p>
        </motion.div>
        <motion.div className="hero-actions" variants={reveal} custom={1.27}>
          <a href="#rsvp" className="button button-primary">{text.heroRsvp} <Icon name="arrow" /></a>
          <a href={wedding.calendar} download className="button button-outline"><Icon name="calendar" />{text.calendar}</a>
        </motion.div>
      </motion.div>
    </section>
  );
}

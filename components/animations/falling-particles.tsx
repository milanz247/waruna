"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const styles = ["heart-wine", "rose", "heart-rose", "jasmine-petal"] as const;

// Fixed seed gives every particle its own movement with stable server/client styles.
let seed = 27;
function sample() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

const particles = Array.from({ length: 26 }, (_, index) => {
  const duration = 12 + sample() * 14;
  return {
    shape: styles[index % styles.length],
    style: {
      "--particle-x": `${3 + sample() * 94}%`,
      "--particle-size": `${8 + sample() * 9}px`,
      "--particle-alpha": 0.31 + sample() * 0.27,
      "--particle-duration": `${duration}s`,
      "--particle-delay": `${-duration * sample()}s`,
      "--particle-drift": `${(sample() - 0.5) * 100}px`,
      "--particle-turn": `${(sample() - 0.5) * 290}deg`,
    } as CSSProperties,
  };
});

export default function FallingParticles() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function syncVisibility() {
      layer.current?.toggleAttribute("data-paused", document.hidden);
    }
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  return (
    <div ref={layer} className="falling-particles" aria-hidden="true">
      {particles.map((particle, index) => (
        <i key={index} className={particle.shape} style={particle.style} />
      ))}
    </div>
  );
}

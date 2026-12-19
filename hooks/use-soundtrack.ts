import { useEffect, useRef, useState } from "react";

export function useSoundtrack() {
  const music = useRef<HTMLAudioElement>(null);
  const paper = useRef<HTMLAudioElement>(null);
  const muted = useRef(false);
  const frame = useRef(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function fade(track: HTMLAudioElement, target: number, duration: number) {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const initial = track.volume;
    function step(now: number) {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      track.volume = initial + (target - initial) * progress;
      if (progress < 1) frame.current = requestAnimationFrame(step);
      else if (!target) track.pause();
    }
    frame.current = requestAnimationFrame(step);
  }

  function startMusic() {
    const track = music.current;
    if (!track || muted.current) return;
    cancelAnimationFrame(frame.current);
    if (track.paused) track.volume = 0.12;
    void track.play().then(() => {
      if (!muted.current) fade(track, 0.42, 1700);
    }).catch(() => setPlaying(false));
  }

  function toggleSound() {
    const track = music.current;
    if (!track) return;
    muted.current = !muted.current && !track.paused && !track.error;
    if (muted.current) {
      paper.current?.pause();
      fade(track, 0, 340);
    } else startMusic();
  }

  function beginOpening(playPaper: boolean) {
    if (muted.current) return;
    startMusic();
    if (playPaper) void paper.current?.play().catch(() => {});
  }
  return { music, paper, playing, setPlaying, toggleSound, beginOpening };
}

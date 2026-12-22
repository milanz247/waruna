import type { ReactNode } from "react";


const strokes = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  volume: <><path d="M3 9h4l5-4v14l-5-4H3z" /><path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></>,
  mute: <><path d="M3 9h4l5-4v14l-5-4H3z" /><path d="m16 10 5 5m0-5-5 5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4m8-4v4M3 10h18m-9 4v4m-2-2h4" /></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" /><circle cx="12" cy="10" r="2.3" /></>,
  phone: <path d="M7 4H4a1 1 0 0 0-1 1c0 9 7 16 16 16a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  message: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3-.6L5 20l1.4-4.2A7.5 7.5 0 1 1 20 11.5Z" />,
  whatsapp: <><path d="M20.5 11.8a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.5-4.6a8.5 8.5 0 1 1 15.5-4.6Z" /><path d="M8.5 7.5h1.4l1.1 2.6-1 1a6.6 6.6 0 0 0 2.8 2.8l1-1 2.6 1.1v1.3c0 .5-.4.9-.9.9a8 8 0 0 1-7.9-7.9c0-.4.4-.8.9-.8Z" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  expand: <path d="M14 5h5v5m0-5-5 5M10 19H5v-5m0 5 5-5" />,
  lotus: <><path d="M12 20c-2.9-2.4-4-5.2-4-8.4 0-3.2 1.5-6.1 4-8.6 2.5 2.5 4 5.4 4 8.6 0 3.2-1.1 6-4 8.4Z" /><path d="M12 20C6.4 20 3 17.2 2 12c2.4.1 4.4.8 6 2M12 20c5.6 0 9-2.8 10-8-2.4.1-4.4.8-6 2M4.5 12.5 4 8c1.4.3 2.8.9 4 2m12 2.5.5-4.5c-1.4.3-2.8.9-4 2" /></>,
  rings: <><circle cx="8.5" cy="14.5" r="5.5" /><circle cx="15.5" cy="14.5" r="5.5" /><path d="m12 4 2-2 2 2-2 2-2-2Z" /></>,
};

export function Icon({ name, className }: { name: keyof typeof strokes; className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{strokes[name]}</svg>;
}

export function Monogram() {
  return (<svg aria-hidden="true" className="monogram" viewBox="0 0 96 96" fill="none">
  <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 38C4 23 25 11 39 16c14 5 3 24-5 36-8 12-8 21 1 21 13 0 23-20 35-43M68 31c-11 18-18 34-14 41 3 5 12 4 19-3"/>
    <path d="M80 34c9-7-3-16-14-10-15 7-19 17-12 23 7 6 20 4 23 14 5 18-34 29-47 16-6-6-2-11 4-13"/>
    <path d="M34 52c8-2 23 3 35-2" strokeWidth="1"/>
    <path d="M17 46c-4 5-5 11-3 16m67-15c5-1 8-5 8-9" strokeWidth="1"/>
  </g>
</svg>);
}

export function Flourish() {
  return (
    <span className="flourish" aria-hidden="true">
      <svg viewBox="0 0 64 25" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(20 0)">{strokes.lotus}</g>
        <path d="M2 17c7-5 13-4 21 1m-13-4c2-3 5-5 9-5-1 3-3 5-6 5m0 1c-4 1-6 3-7 5 4 0 8-1 10-4m46 1c-7-5-13-4-21 1m13-4c-2-3-5-5-9-5 1 3 3 5 6 5m0 1c4 1 6 3 7 5-4 0-8-1-10-4" />
      </svg>
    </span>
  );
}

export function SectionHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="section-heading">
      {subtitle && <p className="eyebrow">{subtitle}</p>}
      <h2>{title}</h2>
      <Flourish />
      {children}
    </div>
  );
}

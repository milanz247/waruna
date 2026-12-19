export const theme = {
  name: "Eternal Romance",
  colors: {
    ivory: "#FCF8F2",
    burgundy: "#780D28",
    blush: "#EAD0CF",
    gold: "#B99A65",
    cocoa: "#39262A",
    paper: "#FFFCF8",
    deep: "#390815",
  },
  fonts: {
    script: "var(--script)",
    heading: "var(--heading)",
    body: "var(--body)",
    sinhala: "var(--sinhala)",
  },
  layout: {
    pageWidth: "1200px",
    edge: "clamp(1.25rem, 5vw, 5rem)",
    sectionSpace: "clamp(4.3rem, 8.2vw, 8.4rem)",
    headerHeight: "4.5rem",
  },
  borders: {
    radius: "0px",
    galleryRadius: "0.55rem",
    pillRadius: "9999px",
    hairlineWidth: "1px",
  },
  animations: {
    ease: "cubic-bezier(.22, .61, .36, 1)",
    envelopeDurationMs: 3400,
    particleCountDesktop: 26,
    particleCountMobile: 16,
  },
} as const;

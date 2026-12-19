export type Language = "en" | "si";

const shortNames = ["Upeksha", "Sam"] as const;
const start = "2027-01-30T17:00:00+05:30";
const address = "316 Ethul Kotte Road, Battaramulla";
const venue = "Waters Edge";

const images = {
  portrait: "/images/Sam%20%26%20Upeksha.webp",
  illustration: "/images/Gemini_Generated_Image_u5pgxou5pgxou5pg.webp",
  lotus: "/artwork/lotus.webp",
  venueWatercolor: "/artwork/waters-edge-watercolor.webp",
};

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  caption: Record<Language, string>;
  note?: Partial<Record<Language, string>>;
  featured?: boolean;
};

const gallery: GalleryImage[] = [
    { src: images.portrait, width: 1800, height: 2400, caption: { en: "Upeksha and Sam", si: "උපේක්ෂා සහ සෑම්" }, featured: true },
    { src: images.illustration, width: 1024, height: 1024, caption: { en: "Wedding illustration", si: "මංගල සිතුවම" } },
];

export const wedding = {
  couple: { bride: "Pabasara Upeksha", groom: "Sam Ernstsson", shortNames, names: shortNames.join(" & "), monogram: ["U", "S"] },
  date: start.slice(0, 10),
  end: "2027-01-31T00:00:00+05:30",
  timeZone: "Asia/Colombo",
  calendarUid: "upeksha-sam-wedding-20270130",
  calendarTimestamp: "20261219T000000Z",
  calendar: "/Upeksha_and_Sam_Wedding.ics",
  location: "Battaramulla, Sri Lanka",
  sections: { countdown: true, couple: true, story: true, schedule: true, gallery: true, contacts: true },
  images,
  gallery,
  invitation: { prefillRsvp: true, guestInformation: true, guestbook: true },
  audio: {
    music: "/audio/a-thousand-years.mp3",
    paper: "/audio/envelope-paper.wav",
  } as { music?: string; paper?: string },
  start,
  address,
  venue,
  receptionVenue: "Waters Edge - Orchid's Garden Hall",
  originalMap: "https://maps.app.google.com/KStp2juMtB5moxZC7",
  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(venue + ", " + address),
  mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.8883287383187!2d79.90226347570417!3d6.903965918335805!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae259f3cb244e45%3A0x6a111b110a11e1f8!2sWaters%20Edge!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk",
  contacts: [
    { name: "Upeksha", phone: "0761651223", whatsapp: "94761651223" },
    { name: "Waruna", phone: "0773375149", whatsapp: "94773375149" },
  ],
};

export const weddingDay = new Date(wedding.start);
export const shortDate: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: wedding.timeZone };
export const longDate: Intl.DateTimeFormatOptions = { ...shortDate, weekday: "long" };


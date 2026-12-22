import type { StoryImageKey } from "./images";

export type Language = "en" | "si";

const shortNames = ["Upeksha", "Sam"] as const;
const start = "2027-01-30T17:00:00+05:30";
const address = "316 Ethul Kotte Road, Battaramulla";
const town = "Battaramulla";
const locationText = `${town}, Sri Lanka`;
const venue = "Waters Edge";
const venueHall = "Fiftykay Orchids";
const venueLocation = `${venue}, ${locationText}`;
const receptionVenueLocation = `${venueHall}, ${venueLocation}`;
const poruwaTime = { en: "5:38 PM", si: "ප.ව. 5:38" };

export const DEFAULT_PRODUCTION_URL = "https://upeksha-sam-wedding-30.vercel.app";

export const wedding = {
  siteUrl: DEFAULT_PRODUCTION_URL,
  couple: { bride: "Pabasara Upeksha", groom: "Sam Ernstsson", shortNames, names: shortNames.join(" & "), monogram: ["U", "S"], sinhala: { bride: "පබසරා උපේක්ෂා", groom: "සෑම් අර්නස්ට්සන්" } },
  date: start.slice(0, 10),
  end: "2027-01-31T00:00:00+05:30",
  timeZone: "Asia/Colombo",
  calendarUid: "upeksha-sam-wedding-20270130",
  calendarTimestamp: "20261219T000000Z",
  calendar: "/Upeksha_and_Sam_Wedding.ics",
  location: "Battaramulla, Sri Lanka",
  town: "Battaramulla",
  sections: { countdown: true, couple: true, story: true, schedule: true, gallery: false, contacts: true },
  story: {
    en: [
      { image: "firstEncounter", year: "Spring 2025", title: "First Encounter", desc: "A chance meeting that ignited a deep connection and unforgettable conversations." },
      { image: "ourJourney", year: "Autumn 2025", title: "Our Journey", desc: "Traveling together, sharing dreams, and building our foundation of love." },
      { image: "theProposal", year: "Winter 2026", title: "The Proposal", desc: "A romantic moment where we decided to spend the rest of our lives together." },
    ],
    si: [
      { image: "firstEncounter", year: "2025 වසන්තය", title: "පළමු හමුවීම", desc: "නොසිතූ හමුවීමකින් ඇරඹුණු සුන්දර ආදර කතාවක ආරම්භය." },
      { image: "ourJourney", year: "2025 ශරත් සෘතුව", title: "අපගේ ගමන", desc: "එකට සංචාරය කරමින්, සිහින බෙදාගනිමින් ගොඩනැගූ බැඳීම." },
      { image: "theProposal", year: "2026 සිසිර සෘතුව", title: "විවාහ යෝජනාව", desc: "මුළු ජීවිත කාලයම එකට ගත කිරීමට තීරණය කළ ඒ රොමෑන්ටික් මොහොත." },
    ],
  } satisfies Record<Language, { image: StoryImageKey; year: string; title: string; desc: string }[]>,
  schedule: {
    en: [
      { time: poruwaTime.en, title: "Poruwa Ceremony", desc: "Traditional Sri Lankan ceremony & blessing of vows" },
      { time: "7:00 PM", title: "Reception", desc: "Welcome drinks, grand entrance & celebratory dining" },
      { time: "8:00 PM", title: "Dinner", desc: "Gourmet buffet dinner & celebratory toasts" },
      { time: "11:00 PM", title: "Away", desc: "Farewell send-off as the couple departs" },
    ],
    si: [
      { time: poruwaTime.si, title: "පෝරුව චාරිත්‍රය", desc: "දේශීය චාරිත්‍රානුකූල පෝරුව මංගල්‍යය සහ ආශීර්වාදය" },
      { time: "ප.ව. 7:00", title: "මංගල සාදය", desc: "පිළිගැනීමේ බීම, රජකීය පැමිණීම සහ මංගල සාදය" },
      { time: "ප.ව. 8:00", title: "රාත්‍රී භෝජනය", desc: "ප්‍රණීත රාත්‍රී භෝජන සංග්‍රහය" },
      { time: "ප.ව. 11:00", title: "නික්මයාම", desc: "අලුත් යුවළ උත්සව භූමියෙන් නික්මයාම" },
    ],
  },
  events: {
    ceremony: {
      venue: venueLocation,
      en: { title: "Poruwa Ceremony", subtitle: "The Marriage Blessing", time: poruwaTime.en },
      si: { title: "පෝරුව චාරිත්‍රය", subtitle: "මංගල ආශීර්වාදය", time: poruwaTime.si },
    },
    reception: {
      venue: venueHall,
      venueGroup: venue,
      location: receptionVenueLocation,
      en: { title: "Grand Evening Reception", subtitle: "Dinner, Drinks & Dancing", time: "7:00 PM - 12:00 AM" },
      si: { title: "සන්ධ්‍යා සාදය", subtitle: "රාත්‍රී භෝජන සංග්‍රහය සහ සංගීතය", time: "ප.ව. 7:00 - මධ්‍යම රාත්‍රී 12:00" },
    },
  },
  invitation: { prefillRsvp: true, guestInformation: false, guestbook: false },
  effects: { fallingPetals: true, ambientDecorations: true },
  rsvp: {
    endpoint: "/api/rsvp",
    web3formsEndpoint: "https://api.web3forms.com/submit",
    maxGuestCount: 10,
    unsignedGuestLimit: 1,
  },
  audio: {
    enabled: true,
    music: "/audio/a-thousand-years.mp3",
    paper: "/audio/envelope-paper.wav",
  },
  start,
  address,
  venue,
  venueHall,
  venueLocation,
  receptionVenueLocation,
  mapsPlaceUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${venueHall}, ${venue}, ${address}, Sri Lanka`),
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


import Image from "next/image";
import { images, type PhotoManifest } from "@/config/images";
import { wedding } from "@/config/wedding";

type EncounterProps = {
  chapter: { year: string; title: string; desc: string };
  photos: PhotoManifest["encounterPortraits"];
  missingPortraitsLabel: string;
};

export default function FirstEncounter({ chapter, photos, missingPortraitsLabel }: EncounterProps) {
  const portraits = [
    { person: "upeksha", name: wedding.couple.shortNames[0], initial: wedding.couple.monogram[0] },
    { person: "sam", name: wedding.couple.shortNames[1], initial: wedding.couple.monogram[1] },
  ] as const;

  return (
    <li className="first-encounter" data-reveal="encounter">
      <div className="encounter-portraits">
        {portraits.map(({ person, name, initial }) => (
          <figure key={person} className={`encounter-portrait encounter-${person}`}>
            <div className="encounter-frame">
              {photos[person] ? (
                <Image src={images.firstEncounter[person]} alt="" fill
                  sizes="(min-width: 760px) 260px, 39vw" />
              ) : (
                <span className="encounter-initial" aria-hidden="true">{initial}</span>
              )}
            </div>
            <figcaption lang="en">{name}</figcaption>
          </figure>
        ))}
        <div className="encounter-divider" aria-hidden="true">
          <span />
          <svg viewBox="0 0 36 34"><path fill="currentColor" d="M18 32C11 27 1 20 1 11 1 2 12-1 18 7c6-8 17-5 17 4 0 9-10 16-17 21Z" /></svg>
          <span />
        </div>
      </div>
      <div className="encounter-copy">
        {(!photos.upeksha || !photos.sam) && <p className="encounter-placeholder-note">{missingPortraitsLabel}</p>}
        <p className="eyebrow">{chapter.year}</p>
        <h3>{chapter.title}</h3>
        <p>{chapter.desc}</p>
      </div>
    </li>
  );
}

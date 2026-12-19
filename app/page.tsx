import Image from "next/image";
import WeddingInvitation from "@/components/invitation/experience";
import { wedding } from "@/config/wedding";

export default function Home() {
  return (
    <WeddingInvitation>
      <div className="hero-frame">
        <div className="hero-photo">
          <Image alt={wedding.couple.names} src={wedding.images.portrait} fill
            sizes="(min-width: 1050px) 505px, (min-width: 760px) 46vw, 86vw" />
        </div>
        <Image className="portrait-sprig" src="/artwork/watercolor-jasmine.webp" alt="" width={240} height={201} />
      </div>
    </WeddingInvitation>
  );
}

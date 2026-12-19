import Image from "next/image";
import { motion } from "motion/react";
import { wedding } from "@/config/wedding";

export function Illustration() {
  return (
    <motion.div aria-hidden="true" className="film-frame" initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: 1.12, duration: 2.25, times: [0, .25, .72, 1] }}>
      <motion.div className="film-print" initial={{ scale: .82, y: 44 }} animate={{ scale: 1, y: 0 }}
        transition={{ delay: 1.12, duration: 2.2, ease: "easeOut" }}>
        <Image src={wedding.images.illustration} alt="" fill sizes="(max-width: 680px) 90vw, 560px" loading="eager" />
        <span className="candlelight" />
      </motion.div>
    </motion.div>
  );
}

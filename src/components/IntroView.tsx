import { motion } from "motion/react";
import { Compass, Sparkles } from "lucide-react";
import { INTRO_CONTENT } from "../data/storyContent";

interface IntroViewProps {
  onReveal: () => void;
}

export function IntroView({ onReveal }: IntroViewProps) {
  const words = INTRO_CONTENT.message.split(" ");

  return (
    <motion.section
      key="intro-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-6 py-12 text-center"
    >
      {/* Subtle nocturnal focal glow */}
      <div
        aria-hidden="true"
        className="ambient-halo-plum pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center">
        {/* Subtle cartographic compass badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#f3c97b]/30 bg-[#181028]/75 shadow-[0_0_24px_rgba(243,201,123,0.16)]"
        >
          <Compass className="h-5 w-5 text-[#f3c97b]" />
        </motion.div>

        {/* Quiet editorial lead-in */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mb-6 text-xs font-medium tracking-[0.22em] text-[#d9b8cc] uppercase sm:text-sm"
        >
          {INTRO_CONTENT.eyebrow}
        </motion.p>

        {/* Mysterious progressive word reveal */}
        <h1 className="font-display text-balance text-3xl leading-[1.28] font-normal tracking-wide text-[#faf4f8] sm:text-5xl sm:leading-[1.22]">
          {words.map((word, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.55 + idx * 0.11,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mr-[0.26em] inline-block"
            >
              {word}
            </motion.span>
          ))}
        </h1>

        {/* Hairline ornament */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 1.85, ease: [0.16, 1, 0.3, 1] }}
          className="my-9 h-px w-24 bg-gradient-to-r from-transparent via-[#f3c97b]/70 to-transparent"
        />

        {/* Primary Reveal CTA */}
        <motion.button
          type="button"
          onClick={onReveal}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 2.1, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="group relative inline-flex min-h-[52px] cursor-pointer items-center gap-3 rounded-full border border-[#f3c97b]/55 bg-gradient-to-r from-[#2c173d]/90 via-[#44204e]/90 to-[#2e183b]/90 px-8 py-3.5 text-sm font-medium tracking-wide text-[#fff7e6] shadow-[0_0_32px_rgba(243,201,123,0.22)] transition-all duration-300 hover:border-[#f3c97b] hover:shadow-[0_0_45px_rgba(243,201,123,0.38)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3c97b] sm:text-base"
        >
          <Sparkles className="h-4 w-4 text-[#f3c97b] transition-transform duration-300 group-hover:rotate-12" />
          <span>{INTRO_CONTENT.cta}</span>
        </motion.button>
      </div>
    </motion.section>
  );
}

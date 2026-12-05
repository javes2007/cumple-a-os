import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Compass, MapPin, Sparkles, Star } from "lucide-react";
import type { StorySection } from "../data/storyContent";
import type { CustomPhotoMap } from "../utils/photoStorage";
import { CompassRose } from "./CompassRose";
import { MapCharacter, type CharacterMood } from "./MapCharacter";

export type TravelPhase = "resting" | "fetching" | "pulling";

interface JourneyMapProps {
  sections: StorySection[];
  currentIndex: number;
  travelPhase?: TravelPhase;
  customPhotos: CustomPhotoMap;
  onSelectSection: (index: number) => void;
  onSparkleBurst?: () => void;
  variant?: "desktop" | "mobile-full";
}

interface SecretNote {
  id: string;
  x: number;
  y: number;
  text: string;
}

const MAP_SECRETS: SecretNote[] = [
  {
    id: "secret-1",
    x: 14,
    y: 24,
    text: "Tu sonrisa ilumina cualquier lugar",
  },
  {
    id: "secret-2",
    x: 47,
    y: 83,
    text: "Tu amistad es un tesoro verdadero",
  },
  {
    id: "secret-3",
    x: 53,
    y: 17,
    text: "Gracias por ser tan auténtica",
  },
  {
    id: "secret-4",
    x: 90,
    y: 35,
    text: "Lo más bonito de la vida te espera",
  },
];

export function JourneyMap({
  sections,
  currentIndex,
  travelPhase = "resting",
  customPhotos,
  onSelectSection,
  onSparkleBurst,
  variant = "desktop",
}: JourneyMapProps) {
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activeSecret, setActiveSecret] = useState<SecretNote | null>(null);

  const handleDiscoverSecret = (secret: SecretNote) => {
    setActiveSecret((prev) => (prev?.id === secret.id ? null : secret));
    if (!discoveredIds.includes(secret.id)) {
      setDiscoveredIds((prev) => [...prev, secret.id]);
      onSparkleBurst?.();
    }
  };

  if (variant === "mobile-full") {
    return (
      <div className="relative mx-auto w-full max-w-md rounded-3xl border border-[#f3c97b]/22 bg-[#120b20]/90 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(243,201,123,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,201,123,0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative mb-4 flex items-center justify-between border-b border-white/10 pb-3 pr-9">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#f3c97b]" />
            <span className="font-display text-lg font-medium tracking-wide text-[#faf4f8]">
              Mapa de tu Sorpresa
            </span>
          </div>
          <span className="text-[11px] tracking-wider text-[#cbb9d8] uppercase">
            5 Paradas
          </span>
        </div>

        {/* Interactive Secret Stars Row on Mobile */}
        <div className="relative mb-4 rounded-2xl border border-[#f3c97b]/20 bg-[#1a102b]/75 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#e9d7eb]">
              Estrellas secretas ({discoveredIds.length}/{MAP_SECRETS.length})
            </span>
            <div className="flex items-center gap-2">
              {MAP_SECRETS.map((sec) => {
                const found = discoveredIds.includes(sec.id);
                const selected = activeSecret?.id === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleDiscoverSecret(sec)}
                    aria-label="Descubrir mensaje secreto"
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                      selected
                        ? "scale-110 border-[#f3c97b] bg-[#f3c97b] text-[#170b24]"
                        : found
                        ? "border-[#f4b8ce]/60 bg-[#3a1f47] text-[#fde7f0]"
                        : "border-[#f3c97b]/35 bg-[#221436] text-[#f3c97b]"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </button>
                );
              })}
            </div>
          </div>
          <AnimatePresence mode="wait">
            {activeSecret && (
              <motion.p
                key={activeSecret.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 font-display text-sm italic text-[#fbe5b4]"
              >
                “{activeSecret.text}”
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Winding Map Trail */}
        <div className="relative space-y-5 pl-6">
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-3 top-4 w-px border-l-2 border-dashed border-[#f3c97b]/35"
          />

          {sections.map((section, idx) => {
            const isActive = idx === currentIndex;
            const isVisited = idx < currentIndex;
            const photoSrc = customPhotos[section.id] || section.defaultPhoto;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(idx)}
                className={`group relative flex w-full items-center gap-3.5 rounded-2xl border p-2.5 text-left transition-all duration-200 ${
                  isActive
                    ? "border-[#f3c97b]/60 bg-[#231538]/90 shadow-[0_0_24px_rgba(243,201,123,0.16)]"
                    : "border-white/10 bg-[#181029]/75 hover:border-[#f4b8ce]/35 hover:bg-[#1f1435]"
                }`}
              >
                <span
                  className={`absolute -left-6 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold transition-all ${
                    isActive
                      ? "scale-110 border-[#f3c97b] bg-[#f3c97b] text-[#170b24] shadow-[0_0_16px_rgba(243,201,123,0.75)]"
                      : isVisited
                      ? "border-[#f4b8ce]/70 bg-[#3a1f47] text-[#fde7f0]"
                      : "border-white/25 bg-[#160f24] text-[#b9a8c9]"
                  }`}
                >
                  {section.pinSymbol}
                </span>

                {photoSrc ? (
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#0e0818]">
                    <img
                      src={photoSrc}
                      alt={section.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl border border-[#f3c97b]/35 bg-gradient-to-br from-[#3b1c4a] to-[#1b0e29]">
                    <Sparkles className="h-5 w-5 text-[#f3c97b]" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-[#d6c2dd]">
                    <span className="font-medium text-[#f3c97b]">
                      {section.chapterLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-mono text-[10px] text-[#a996ba]">
                      {section.coordinates}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-display text-base font-medium text-[#faf4f8]">
                    {section.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Desktop sweeping interactive cartographic map canvas
  const buildSmoothPath = () => {
    if (sections.length < 2) return "";
    let d = `M ${sections[0].mapPos.x} ${sections[0].mapPos.y}`;
    for (let i = 0; i < sections.length - 1; i++) {
      const p0 = sections[i].mapPos;
      const p1 = sections[i + 1].mapPos;
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const buildProgressPath = () => {
    if (currentIndex === 0) return "";
    let d = `M ${sections[0].mapPos.x} ${sections[0].mapPos.y}`;
    for (let i = 0; i < currentIndex; i++) {
      const p0 = sections[i].mapPos;
      const p1 = sections[i + 1].mapPos;
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const currSection = sections[currentIndex];
  const nextIndex =
    currentIndex < sections.length - 1 ? currentIndex + 1 : currentIndex;
  const nextSection = sections[nextIndex];
  const currPos = currSection?.mapPos ?? { x: 18, y: 74 };
  const nextPos = nextSection?.mapPos ?? currPos;

  // Compute little traveler coordinates and mood based on travelPhase
  let charX = currPos.x;
  let charY = currPos.y;
  let charMood: CharacterMood = currSection?.isCelebration
    ? "celebrating"
    : "listening";
  let charFacing: "left" | "right" =
    nextPos.x >= currPos.x ? "right" : "left";
  let charCaption: string | undefined;

  if (travelPhase === "fetching") {
    // Runs across the map to the next pin
    charX = nextPos.x - 4;
    charY = nextPos.y;
    charMood = "running";
    charFacing = nextPos.x >= currPos.x ? "right" : "left";
    charCaption = "¡Buscando la siguiente!";
  } else if (travelPhase === "pulling") {
    // Leans back pulling the next section along the route
    charX = (currPos.x + nextPos.x) / 2;
    charY = (currPos.y + nextPos.y) / 2;
    charMood = "pulling";
    charFacing = nextPos.x >= currPos.x ? "right" : "left";
    charCaption = "¡Jalando tu sorpresa!";
  }

  return (
    <div className="relative h-[530px] w-full overflow-hidden rounded-[28px] border border-[#f3c97b]/22 bg-[#110a1f]/80 shadow-[0_24px_64px_rgba(0,0,0,0.55)] backdrop-blur-md xl:h-[570px]">
      {/* Subtle cartographic lat/long grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(243,201,123,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,201,123,0.07) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Topographic contour rings + SVG path + golden pull tether */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <ellipse
          cx="22"
          cy="72"
          rx="26"
          ry="20"
          fill="none"
          stroke="rgba(244, 184, 206, 0.06)"
          strokeWidth="0.3"
        />
        <ellipse
          cx="76"
          cy="28"
          rx="28"
          ry="22"
          fill="none"
          stroke="rgba(243, 201, 123, 0.06)"
          strokeWidth="0.3"
        />
        <ellipse
          cx="55"
          cy="52"
          rx="38"
          ry="30"
          fill="none"
          stroke="rgba(199, 146, 234, 0.05)"
          strokeWidth="0.25"
        />

        {/* Full dashed map trail */}
        <path
          d={buildSmoothPath()}
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="0.65"
          strokeDasharray="1.6 1.6"
          strokeLinecap="round"
        />

        {/* Illuminated traversed path */}
        {currentIndex > 0 && (
          <motion.path
            key={`progress-${currentIndex}`}
            initial={{ pathLength: 0.65, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            d={buildProgressPath()}
            fill="none"
            stroke="url(#trailGrad)"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        )}

        {/* Glowing golden rope tether when pulling next stop */}
        {travelPhase === "pulling" && (
          <motion.line
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            x1={charX}
            y1={charY}
            x2={nextPos.x}
            y2={nextPos.y}
            stroke="#f3c97b"
            strokeWidth="0.85"
            strokeDasharray="1.5 1"
          />
        )}

        <defs>
          <linearGradient id="trailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f4b8ce" />
            <stop offset="100%" stopColor="#f3c97b" />
          </linearGradient>
        </defs>
      </svg>

      {/* Map Header & Compass */}
      <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2">
        <MapPin className="h-3.5 w-3.5 text-[#f3c97b]" />
        <span className="text-[11px] font-medium tracking-[0.18em] text-[#e7d6e9]/80 uppercase">
          Carta del Recorrido
        </span>
      </div>

      <CompassRose className="pointer-events-none absolute right-4 top-3 z-10 h-20 w-20 opacity-75" />

      {/* Interactive Secret Stars scattered on the map */}
      {MAP_SECRETS.map((secret) => {
        const found = discoveredIds.includes(secret.id);
        const isOpen = activeSecret?.id === secret.id;
        return (
          <div
            key={secret.id}
            style={{ left: `${secret.x}%`, top: `${secret.y}%` }}
            className="absolute z-25 -translate-x-1/2 -translate-y-1/2"
          >
            <button
              type="button"
              onClick={() => handleDiscoverSecret(secret)}
              aria-label="Estrella secreta del mapa"
              title="Toca para descubrir un mensaje secreto"
              className={`group flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 ${
                isOpen
                  ? "scale-115 border-[#fff4d4] bg-[#f3c97b] text-[#170b24] shadow-[0_0_20px_rgba(243,201,123,0.9)]"
                  : found
                  ? "border-[#f4b8ce]/65 bg-[#361b47]/90 text-[#f4b8ce] hover:scale-110"
                  : "border-[#f3c97b]/40 bg-[#1a102b]/80 text-[#f3c97b] hover:scale-115 hover:border-[#f3c97b]"
              }`}
            >
              <Star className="h-3.5 w-3.5 fill-current" />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.94 }}
                  className="pointer-events-none absolute bottom-10 left-1/2 z-40 w-44 -translate-x-1/2 rounded-xl border border-[#f3c97b]/45 bg-[#1b112c]/95 px-3 py-2 text-center shadow-2xl backdrop-blur-md"
                >
                  <p className="font-display text-xs italic text-[#fbe5b4]">
                    “{secret.text}”
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {/* Interactive Pinned Photo Waypoints */}
      {sections.map((section, idx) => {
        const isActive = idx === currentIndex;
        const isVisited = idx < currentIndex;
        const isBeingPulled =
          travelPhase === "pulling" && idx === nextIndex;
        const photoSrc = customPhotos[section.id] || section.defaultPhoto;
        const placeCardAbove = section.mapPos.y > 52;

        return (
          <motion.div
            key={section.id}
            animate={
              isBeingPulled
                ? {
                    scale: [1, 1.08, 1.04],
                    x: [0, -6, -3],
                  }
                : { scale: 1, x: 0 }
            }
            transition={{ duration: 0.6 }}
            style={{
              left: `${section.mapPos.x}%`,
              top: `${section.mapPos.y}%`,
            }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          >
            {/* Floating Pinned Polaroid Card near waypoint */}
            <button
              type="button"
              onClick={() => onSelectSection(idx)}
              aria-label={`Ir a ${section.chapterLabel}: ${section.title}`}
              style={{
                transform: `rotate(${section.tiltDeg ?? 0}deg)`,
              }}
              className={`group absolute left-1/2 -translate-x-1/2 cursor-pointer transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#f3c97b] ${
                placeCardAbove ? "bottom-7" : "top-7"
              } ${
                isActive || isBeingPulled
                  ? "z-30 scale-105"
                  : "z-20 opacity-85 hover:z-30 hover:scale-105 hover:opacity-100"
              }`}
            >
              <div
                className={`w-28 rounded-xl border p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-all duration-300 xl:w-32 ${
                  isActive || isBeingPulled
                    ? "border-[#f3c97b] bg-[#241638]/95 shadow-[0_0_26px_rgba(243,201,123,0.28)]"
                    : "border-white/15 bg-[#170f26]/90 group-hover:border-[#f4b8ce]/55"
                }`}
              >
                {photoSrc ? (
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#0d0717]">
                    <img
                      src={photoSrc}
                      alt={section.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-lg bg-gradient-to-br from-[#3a1a4a] via-[#281239] to-[#1a0d27] p-2">
                    <Sparkles className="h-5 w-5 text-[#f3c97b]" />
                    <span className="mt-1 font-display text-[11px] font-medium text-[#fde6b1]">
                      ¡Feliz Día!
                    </span>
                  </div>
                )}
                <p className="mt-1.5 truncate px-0.5 text-center font-display text-xs font-medium text-[#f8f0f6]">
                  {section.chapterLabel}
                </p>
              </div>
            </button>

            {/* Glowing Waypoint Pin */}
            <button
              type="button"
              onClick={() => onSelectSection(idx)}
              aria-label={`Seleccionar ${section.chapterLabel}`}
              className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3c97b] ${
                isActive
                  ? "scale-115 border-[#fff4d4] bg-gradient-to-br from-[#f3c97b] to-[#e58fb3] text-[#170b24] shadow-[0_0_24px_rgba(243,201,123,0.85)]"
                  : isVisited
                  ? "border-[#f4b8ce] bg-[#361c46] text-[#fde7f0] hover:scale-110"
                  : "border-white/30 bg-[#19102b] text-[#cbb9d8] hover:scale-110 hover:border-[#f3c97b]/70"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -inset-2 animate-ping rounded-full bg-[#f3c97b]/30"
                  style={{ animationDuration: "2.4s" }}
                />
              )}
              <span className="relative z-10">{section.pinSymbol}</span>
            </button>
          </motion.div>
        );
      })}

      {/* Animated Running & Pulling Little Messenger Character on the Map */}
      <motion.div
        animate={{
          left: `${charX}%`,
          top: `${charY}%`,
        }}
        transition={{
          duration: travelPhase === "fetching" ? 0.95 : 0.85,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute z-35 -translate-x-1/2 -translate-y-1/2 translate-x-6 -translate-y-3"
      >
        <MapCharacter
          mood={charMood}
          facing={charFacing}
          size="md"
          caption={charCaption}
        />
      </motion.div>

      {/* Bottom coordinate & secret discovery footer */}
      <div className="pointer-events-none absolute bottom-3 left-5 right-5 flex items-center justify-between text-[11px] text-[#b4a0c4]/85">
        <span>
          Estrellas secretas: {discoveredIds.length}/{MAP_SECRETS.length}
        </span>
        <span className="font-mono tabular-nums">
          {sections[currentIndex]?.coordinates}
        </span>
      </div>
    </div>
  );
}

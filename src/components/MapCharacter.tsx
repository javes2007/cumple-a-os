import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type CharacterMood = "listening" | "running" | "pulling" | "celebrating";

interface MapCharacterProps {
  mood: CharacterMood;
  facing?: "left" | "right";
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  caption?: string;
}

const SIZE_CLASSES = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-16 w-16 sm:h-[72px] sm:w-[72px]",
};

const TAP_MESSAGES = [
  "¡Aquí estoy para guiarte!",
  "¡Qué bonito detalle para ti!",
  "¡Sigamos el mapa!",
  "¡Te mereces todo lo bonito!",
];

export function MapCharacter({
  mood,
  facing = "right",
  size = "md",
  interactive = true,
  caption,
}: MapCharacterProps) {
  const [tapCount, setTapCount] = useState(0);
  const [showBubble, setShowBubble] = useState(false);

  const handleTap = () => {
    if (!interactive) return;
    setTapCount((c) => c + 1);
    setShowBubble(true);
    window.setTimeout(() => setShowBubble(false), 2000);
  };

  const isRunning = mood === "running";
  const isPulling = mood === "pulling";
  const isCelebrating = mood === "celebrating";

  const bodyRotate = isRunning ? 10 : isPulling ? -14 : 0;

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {/* Optional speech bubble on tap or during action */}
      <AnimatePresence>
        {(showBubble || caption) && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#f3c97b]/45 bg-[#1b112c]/95 px-2.5 py-1 text-[11px] font-medium text-[#fbe5b4] shadow-lg backdrop-blur-sm"
          >
            {showBubble
              ? TAP_MESSAGES[tapCount % TAP_MESSAGES.length]
              : caption}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleTap}
        disabled={!interactive}
        aria-label="Pequeño guía del mapa"
        animate={
          isRunning
            ? { y: [0, -4, 0, -4, 0], rotate: bodyRotate }
            : isPulling
            ? { x: [0, -3, 0, -2, 0], rotate: bodyRotate }
            : isCelebrating
            ? { y: [0, -7, 0], rotate: [0, -4, 4, 0] }
            : { y: [0, -2.5, 0], rotate: 0 }
        }
        transition={
          isRunning
            ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
            : isPulling
            ? { duration: 0.65, repeat: Infinity, ease: "easeInOut" }
            : isCelebrating
            ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
            : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
        }
        whileTap={interactive ? { scale: 0.9, y: -6 } : undefined}
        className={`relative ${SIZE_CLASSES[size]} ${
          interactive ? "cursor-pointer" : "pointer-events-none"
        } focus-visible:outline-2 focus-visible:outline-[#f3c97b] rounded-full`}
      >
        {/* Warm aura behind the little traveler */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full bg-[#f3c97b]/20 blur-md"
        />

        <svg
          viewBox="0 0 80 84"
          className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
          style={{
            transform: facing === "left" ? "scaleX(-1)" : undefined,
          }}
        >
          <defs>
            <linearGradient id="cloakGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6d3278" />
              <stop offset="100%" stopColor="#3c1847" />
            </linearGradient>
            <linearGradient id="scarfGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f4b8ce" />
              <stop offset="100%" stopColor="#f3c97b" />
            </linearGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="40" cy="77" rx="16" ry="3.5" fill="rgba(0,0,0,0.38)" />

          {/* Flowing little scarf tail when running or pulling */}
          <motion.path
            d="M28 45 Q14 43 8 49 Q16 54 29 50 Z"
            fill="url(#scarfGrad)"
            animate={
              isRunning || isPulling
                ? {
                    d: [
                      "M28 45 Q12 40 5 47 Q15 53 29 50 Z",
                      "M28 45 Q14 48 7 54 Q17 56 29 50 Z",
                      "M28 45 Q12 40 5 47 Q15 53 29 50 Z",
                    ],
                  }
                : undefined
            }
            transition={{ duration: 0.45, repeat: Infinity }}
          />

          {/* Little dust puffs behind feet while running/pulling */}
          {(isRunning || isPulling) && (
            <g opacity="0.75">
              <motion.circle
                cx="19"
                cy="73"
                r="2.6"
                fill="#f3c97b"
                animate={{ cx: [22, 11], opacity: [0.8, 0], r: [2.2, 4] }}
                transition={{ duration: 0.55, repeat: Infinity }}
              />
              <motion.circle
                cx="25"
                cy="75"
                r="2"
                fill="#f4b8ce"
                animate={{ cx: [26, 15], opacity: [0.7, 0], r: [1.8, 3.2] }}
                transition={{ duration: 0.55, delay: 0.25, repeat: Infinity }}
              />
            </g>
          )}

          {/* Back Leg */}
          <motion.path
            d="M36 62 L32 74"
            stroke="#f9edf3"
            strokeWidth="4.2"
            strokeLinecap="round"
            animate={
              isRunning
                ? { d: ["M36 62 L27 72", "M36 62 L44 73", "M36 62 L27 72"] }
                : isPulling
                ? { d: ["M36 62 L29 74", "M36 62 L33 74", "M36 62 L29 74"] }
                : undefined
            }
            transition={{ duration: 0.36, repeat: Infinity }}
          />

          {/* Front Leg */}
          <motion.path
            d="M45 62 L47 74"
            stroke="#fde7f0"
            strokeWidth="4.2"
            strokeLinecap="round"
            animate={
              isRunning
                ? { d: ["M45 62 L54 71", "M45 62 L35 74", "M45 62 L54 71"] }
                : isPulling
                ? { d: ["M45 62 L49 74", "M45 62 L45 74", "M45 62 L49 74"] }
                : undefined
            }
            transition={{ duration: 0.36, repeat: Infinity }}
          />

          {/* Cozy Cloak / Body */}
          <path
            d="M27 44 C26 57, 29 65, 40 65 C51 65, 54 57, 53 44 C50 38, 30 38, 27 44 Z"
            fill="url(#cloakGrad)"
            stroke="#f3c97b"
            strokeWidth="1.2"
          />

          {/* Tiny golden star emblem on cloak */}
          <circle cx="40" cy="54" r="2.2" fill="#f3c97b" />

          {/* Scarf collar */}
          <rect
            x="29"
            y="41"
            width="22"
            height="6"
            rx="3"
            fill="url(#scarfGrad)"
          />

          {/* Head + Hood */}
          <circle
            cx="40"
            cy="27"
            r="16.5"
            fill="url(#cloakGrad)"
            stroke="#f3c97b"
            strokeWidth="1.2"
          />
          {/* Little hood point / star antenna */}
          <path
            d="M36 11 Q40 4 46 8 Q43 13 41 12 Z"
            fill="#6d3278"
            stroke="#f3c97b"
            strokeWidth="1"
          />
          <circle cx="46" cy="7.5" r="2.2" fill="#fde68a" />

          {/* Face */}
          <circle cx="42" cy="28" r="11.5" fill="#fff5ec" />

          {/* Rosy cheeks */}
          <ellipse cx="36" cy="31" rx="2.4" ry="1.4" fill="#f4b8ce" opacity="0.85" />
          <ellipse cx="48.5" cy="31" rx="2.4" ry="1.4" fill="#f4b8ce" opacity="0.85" />

          {/* Expressive Eyes */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.15, 1, 1] }}
            transition={{ duration: 3.8, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
            style={{ transformOrigin: "42px 27px" }}
          >
            <circle cx="38.5" cy="27" r="1.8" fill="#231231" />
            <circle cx="46.5" cy="27" r="1.8" fill="#231231" />
            <circle cx="39.1" cy="26.3" r="0.6" fill="#ffffff" />
            <circle cx="47.1" cy="26.3" r="0.6" fill="#ffffff" />
          </motion.g>

          {/* Cute smile */}
          <path
            d={
              isPulling
                ? "M40.5 32 Q43 30.5 45.5 32"
                : "M40 31.5 Q43 34 46 31.5"
            }
            fill="none"
            stroke="#3a1c47"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Arm & Lantern / Pulling Hand */}
          {isPulling ? (
            /* Both arms reaching forward/right holding glowing tether */
            <g>
              <path
                d="M49 46 L63 44"
                stroke="#fff5ec"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <circle cx="64" cy="44" r="3" fill="#f3c97b" />
            </g>
          ) : isCelebrating ? (
            /* Arms raised happily */
            <g>
              <path
                d="M28 46 L21 35"
                stroke="#fff5ec"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M52 46 L59 35"
                stroke="#fff5ec"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </g>
          ) : (
            /* Holding tiny warm star-lantern */
            <g>
              <motion.path
                d="M51 46 L59 49"
                stroke="#fff5ec"
                strokeWidth="3.4"
                strokeLinecap="round"
                animate={
                  isRunning
                    ? { d: ["M51 46 L58 43", "M51 46 L56 52", "M51 46 L58 43"] }
                    : undefined
                }
                transition={{ duration: 0.36, repeat: Infinity }}
              />
              {/* Tiny lantern hanging */}
              <line
                x1="59"
                y1="49"
                x2="59"
                y2="55"
                stroke="#f3c97b"
                strokeWidth="1.2"
              />
              <circle cx="59" cy="58" r="4.5" fill="rgba(243, 201, 123, 0.32)" />
              <rect
                x="56.5"
                y="55"
                width="5"
                height="6.5"
                rx="1.5"
                fill="#fde68a"
                stroke="#d99f4c"
                strokeWidth="0.9"
              />
            </g>
          )}
        </svg>
      </motion.button>
    </div>
  );
}

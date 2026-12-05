import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";

interface BirthdayCakeProps {
  onBlowCandles?: () => void;
}

const CANDLE_POSITIONS = [
  { x: 96, delay: "0s" },
  { x: 118, delay: "0.25s" },
  { x: 140, delay: "0.1s" },
  { x: 162, delay: "0.35s" },
  { x: 184, delay: "0.18s" },
];

export function BirthdayCake({ onBlowCandles }: BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [wishMade, setWishMade] = useState(false);

  const handleToggleCandles = () => {
    if (candlesLit) {
      setCandlesLit(false);
      setWishMade(true);
      onBlowCandles?.();
    } else {
      setCandlesLit(true);
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Warm luminous halo behind the cake */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-8 rounded-full transition-opacity duration-700 ${
          candlesLit ? "opacity-90" : "opacity-35"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(243, 201, 123, 0.24) 0%, rgba(229, 143, 179, 0.14) 45%, rgba(9, 6, 17, 0) 74%)",
        }}
      />

      <button
        type="button"
        onClick={handleToggleCandles}
        aria-label={
          candlesLit
            ? "Soplar las velas del pastel"
            : "Volver a encender las velas"
        }
        className="group relative cursor-pointer rounded-3xl p-2 transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3c97b]"
      >
        <svg
          viewBox="0 0 280 235"
          className="animate-gentle-float h-44 w-56 drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] sm:h-52 sm:w-64"
          role="img"
          aria-label="Pastel de cumpleaños iluminado con flores y velas"
        >
          <defs>
            <linearGradient id="cakeTierTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b346f" />
              <stop offset="100%" stopColor="#461d4c" />
            </linearGradient>
            <linearGradient id="cakeTierBottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#58275d" />
              <stop offset="100%" stopColor="#35143b" />
            </linearGradient>
            <linearGradient id="icingGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde7f0" />
              <stop offset="55%" stopColor="#f4b8ce" />
              <stop offset="100%" stopColor="#e58fb3" />
            </linearGradient>
            <linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d99f4c" />
              <stop offset="50%" stopColor="#fae2a8" />
              <stop offset="100%" stopColor="#d99f4c" />
            </linearGradient>
            <linearGradient id="standGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f3c97b" />
              <stop offset="100%" stopColor="#9c6c2d" />
            </linearGradient>
            <radialGradient id="flameHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 226, 138, 0.75)" />
              <stop offset="55%" stopColor="rgba(243, 175, 86, 0.24)" />
              <stop offset="100%" stopColor="rgba(243, 175, 86, 0)" />
            </radialGradient>
            <linearGradient id="flameBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="45%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          {/* Pedestal stand */}
          <ellipse cx="140" cy="216" rx="68" ry="8" fill="rgba(0,0,0,0.42)" />
          <path
            d="M126 196 L154 196 L162 214 L118 214 Z"
            fill="url(#standGrad)"
          />
          <ellipse cx="140" cy="195" rx="92" ry="11" fill="url(#goldRim)" />
          <ellipse cx="140" cy="193" rx="88" ry="9" fill="#25132d" />

          {/* Bottom tier */}
          <rect
            x="64"
            y="132"
            width="152"
            height="58"
            rx="14"
            fill="url(#cakeTierBottom)"
          />
          {/* Gold pearl trim bottom */}
          <path
            d="M66 186 Q140 194 214 186"
            stroke="url(#goldRim)"
            strokeWidth="2.5"
            fill="none"
          />
          {/* Bottom tier icing drips */}
          <path
            d="M64 138 C64 130, 216 130, 216 138 L216 146 C207 154, 198 144, 190 151 C182 158, 174 143, 165 150 C156 157, 148 143, 140 151 C132 158, 123 144, 114 150 C105 156, 97 143, 88 150 C79 156, 72 145, 64 148 Z"
            fill="url(#icingGlow)"
          />

          {/* Top tier */}
          <rect
            x="84"
            y="84"
            width="112"
            height="50"
            rx="12"
            fill="url(#cakeTierTop)"
          />
          {/* Top tier icing drips */}
          <path
            d="M84 90 C84 82, 196 82, 196 90 L196 99 C188 106, 179 97, 171 103 C162 110, 155 96, 146 102 C137 109, 130 96, 121 103 C112 109, 105 97, 96 103 C90 107, 86 102, 84 100 Z"
            fill="url(#icingGlow)"
          />

          {/* Decorative golden dots on bottom tier */}
          {[80, 104, 128, 152, 176, 200].map((cx) => (
            <circle key={cx} cx={cx} cy="168" r="2.2" fill="#f3c97b" opacity="0.85" />
          ))}

          {/* Delicate floral blossoms on cake rim */}
          {[
            { cx: 78, cy: 186, r: 6 },
            { cx: 92, cy: 190, r: 5 },
            { cx: 188, cy: 190, r: 5 },
            { cx: 202, cy: 186, r: 6 },
            { cx: 140, cy: 132, r: 5.5 },
          ].map((fl, i) => (
            <g key={i} transform={`translate(${fl.cx}, ${fl.cy})`}>
              <circle cx="-3" cy="-2" r={fl.r * 0.55} fill="#f4b8ce" />
              <circle cx="3" cy="-2" r={fl.r * 0.55} fill="#f9d5e5" />
              <circle cx="0" cy="3" r={fl.r * 0.55} fill="#e58fb3" />
              <circle cx="0" cy="0" r={fl.r * 0.3} fill="#f3c97b" />
            </g>
          ))}

          {/* 5 Candles */}
          {CANDLE_POSITIONS.map((candle, idx) => (
            <g key={idx}>
              {/* Candle body */}
              <rect
                x={candle.x - 3}
                y="55"
                width="6"
                height="29"
                rx="2.5"
                fill={idx % 2 === 0 ? "#fde7f0" : "#f3c97b"}
              />
              {/* Subtle stripe */}
              <line
                x1={candle.x - 2}
                y1="62"
                x2={candle.x + 2}
                y2="65"
                stroke="#b47b34"
                strokeWidth="1"
                opacity="0.5"
              />
              <line
                x1={candle.x - 2}
                y1="72"
                x2={candle.x + 2}
                y2="75"
                stroke="#b47b34"
                strokeWidth="1"
                opacity="0.5"
              />
              {/* Wick */}
              <line
                x1={candle.x}
                y1="55"
                x2={candle.x}
                y2="49"
                stroke="#2d192e"
                strokeWidth="1.4"
              />

              {/* Lit Flame */}
              {candlesLit ? (
                <g>
                  <circle
                    cx={candle.x}
                    cy="41"
                    r="16"
                    fill="url(#flameHalo)"
                  />
                  <g
                    className="animate-flame"
                    style={{
                      transformOrigin: `${candle.x}px 49px`,
                      animationDelay: candle.delay,
                    }}
                  >
                    <path
                      d={`M ${candle.x} 31 C ${candle.x + 5.5} 39, ${candle.x + 4.5} 48, ${candle.x} 49 C ${candle.x - 4.5} 48, ${candle.x - 5.5} 39, ${candle.x} 31 Z`}
                      fill="url(#flameBody)"
                    />
                    <ellipse
                      cx={candle.x}
                      cy="43.5"
                      rx="1.8"
                      ry="3.2"
                      fill="#fffef2"
                    />
                  </g>
                </g>
              ) : (
                /* Soft rising smoke wisp after blowing out */
                <path
                  d={`M ${candle.x} 48 Q ${candle.x - 3} 40 ${candle.x + 2} 33 T ${candle.x - 1} 21`}
                  fill="none"
                  stroke="rgba(232, 220, 230, 0.35)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
            </g>
          ))}
        </svg>
      </button>

      {/* Interactive candle action button */}
      <div className="mt-1 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggleCandles}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#f3c97b]/35 bg-[#1b1128]/75 px-4 py-1.5 text-xs font-medium tracking-wide text-[#fbe5b4] transition-all duration-200 hover:border-[#f3c97b]/70 hover:bg-[#27183a] active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f3c97b]" />
          <span>
            {candlesLit
              ? "Pedir un deseo y soplar las velas"
              : "Volver a encender las velas"}
          </span>
        </button>

        <AnimatePresence>
          {wishMade && !candlesLit && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-[#f4b8ce]"
            >
              Deseo pedido. Que cada sueño tuyo se haga realidad.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

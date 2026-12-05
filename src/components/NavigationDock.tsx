import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { VoiceStatus } from "../audio/voiceEngine";
import type { StorySection } from "../data/storyContent";

import type { TravelPhase } from "./JourneyMap";

interface NavigationDockProps {
  sections: StorySection[];
  currentIndex: number;
  voiceStatus: VoiceStatus;
  autoAdvance: boolean;
  travelPhase: TravelPhase;
  onPrev: () => void;
  onNext: () => void;
  onSelectSection: (index: number) => void;
  onTogglePlayPause: () => void;
  onReplayVoice: () => void;
  onToggleAutoAdvance: () => void;
  onRestartStory: () => void;
}

export function NavigationDock({
  sections,
  currentIndex,
  voiceStatus,
  autoAdvance,
  travelPhase,
  onPrev,
  onNext,
  onSelectSection,
  onTogglePlayPause,
  onReplayVoice,
  onToggleAutoAdvance,
  onRestartStory,
}: NavigationDockProps) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === sections.length - 1;

  const isPlaying = voiceStatus === "playing";
  const isLoading = voiceStatus === "loading";

  return (
    <nav
      aria-label="Controles de navegación y narración"
      className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-1.5 px-3 pb-3 pt-1 sm:px-6 sm:pb-5"
    >
      {/* Subtle auto-advance countdown notice when character is running/pulling */}
      {travelPhase !== "resting" && !isLast && (
        <div className="flex items-center gap-2 rounded-full border border-[#f3c97b]/35 bg-[#1b112c]/90 px-3 py-1 text-[11px] font-medium text-[#fbe5b4] backdrop-blur-md">
          <Sparkles className="h-3 w-3 animate-pulse text-[#f3c97b]" />
          <span>
            {travelPhase === "fetching"
              ? "Buscando la siguiente parada..."
              : "Trayendo la siguiente sorpresa..."}
          </span>
        </div>
      )}

      {/* Interactive Chapter Progress Indicator */}
      <div
        className="flex items-center gap-2"
        role="tablist"
        aria-label="Paradas del mapa"
      >
        {sections.map((section, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Ir a ${section.chapterLabel}: ${section.title}`}
              onClick={() => onSelectSection(idx)}
              className="group flex min-h-[26px] items-center px-0.5 py-1 focus-visible:outline-2 focus-visible:outline-[#f3c97b]"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  active
                    ? "w-7 bg-[#f3c97b] shadow-[0_0_10px_rgba(243,201,123,0.7)]"
                    : idx < currentIndex
                    ? "w-2.5 bg-[#f4b8ce]/65 group-hover:bg-[#f4b8ce]"
                    : "w-2 bg-white/25 group-hover:bg-white/50"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Unified Compact Dock */}
      <div className="flex w-full max-w-2xl items-center justify-between gap-1.5 rounded-full border border-white/12 bg-[#140e22]/88 px-2 py-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-md sm:gap-2 sm:px-3.5">
        {/* Previous Button */}
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Parada anterior"
          className={`inline-flex min-h-[42px] items-center gap-1 rounded-full px-2.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap sm:px-3.5 ${
            isFirst
              ? "cursor-not-allowed text-white/25"
              : "text-[#e8dce6] hover:bg-white/8 hover:text-white active:scale-95"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {/* Center: Voice & Auto-Sequence Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? "Pausar narración" : "Reproducir narración"}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#f4b8ce]/25 bg-[#221636]/90 px-3 py-2 text-xs font-medium text-[#f9edf3] transition-all duration-200 hover:border-[#f4b8ce]/55 hover:bg-[#2c1d45] active:scale-95 whitespace-nowrap sm:px-3.5"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#f3c97b]" />
            ) : isPlaying ? (
              <Pause className="h-3.5 w-3.5 text-[#f3c97b]" />
            ) : (
              <Play className="h-3.5 w-3.5 text-[#f3c97b]" />
            )}
            <span>
              {isLoading
                ? "Voz..."
                : isPlaying
                ? "Pausar"
                : "Escuchar"}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplayVoice}
            aria-label="Repetir narración"
            title="Repetir narración"
            className="inline-flex min-h-[42px] min-w-[40px] items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#d8c8df] transition-all duration-200 hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleAutoAdvance}
            aria-pressed={autoAdvance}
            aria-label={
              autoAdvance
                ? "Recorrido automático activado. Toca para pausar"
                : "Recorrido automático en pausa. Toca para activar"
            }
            title={
              autoAdvance
                ? "Secuencia automática activa"
                : "Secuencia automática en pausa"
            }
            className={`inline-flex min-h-[42px] items-center gap-1 rounded-full border px-2.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap sm:px-3 ${
              autoAdvance
                ? "border-[#f3c97b]/45 bg-[#f3c97b]/16 text-[#fbe5b4]"
                : "border-white/12 bg-white/5 text-[#a996ba] hover:text-white"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>{autoAdvance ? "Auto" : "Manual"}</span>
          </button>
        </div>

        {/* Next / Restart Button */}
        {!isLast ? (
          <button
            type="button"
            onClick={onNext}
            aria-label="Siguiente parada"
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-gradient-to-r from-[#e58fb3] to-[#f3c97b] px-3 py-2 text-xs font-semibold text-[#180c24] shadow-[0_6px_18px_rgba(243,201,123,0.28)] transition-all duration-200 hover:brightness-105 active:scale-95 whitespace-nowrap sm:px-4"
          >
            <span className="hidden sm:inline">Siguiente</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onRestartStory}
            aria-label="Volver al inicio"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#f3c97b]/40 bg-[#f3c97b]/15 px-3 py-2 text-xs font-medium text-[#fbe5b4] transition-all duration-200 hover:bg-[#f3c97b]/25 active:scale-95 whitespace-nowrap sm:px-4"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Repetir viaje</span>
          </button>
        )}
      </div>
    </nav>
  );
}
